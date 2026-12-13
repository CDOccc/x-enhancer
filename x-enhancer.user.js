// ==UserScript==
// @name               X (Twitter) Enhancer Suite
// @name:zh-CN         X (Twitter) 实用增强套件
// @name:zh-TW         X (Twitter) 實用增強套件
// @name:ja            X (Twitter) 実用拡張スイート
// @name:ko            X (Twitter) 실용 확장 스위트
// @name:es            X (Twitter) Suite de Mejoras
// @namespace          https://greasyfork.org/users/1672847
// @version            3.3.5
// @description        Practical X (Twitter) enhancement suite: HD media downloader, ad blocker & multi-account sync, clean UI, profile media/likes tabs, follow filter & bio search, and rate-limit auto-retry.
// @description:zh-CN  X (Twitter) 实用增强套件：原图/视频下载、自动广告屏蔽与跨账号同步、界面净化、主页展开媒体与恢复喜欢、关注筛选与简介搜索、限频自动重试，内置多语言控制面板。
// @description:zh-TW  X (Twitter) 實用增強套件：原圖/影片下載、自動廣告封鎖與跨帳號同步、介面淨化、個人檔案展開媒體與恢復喜歡、跟隨篩選與簡介搜尋、限流自動重試，內建多語言控制面板。
// @description:ja     X (Twitter) 用実用拡張スイート：原寸画像・高画質動画保存、広告自動ブロック＆複数アカウント同期、画面整理、メディア展開・いいねタブ復元、フォロー検索・制限自動リトライ。
// @description:ko     X (Twitter) 실용 확장 스위트: 원본 이미지·고화질 동영상 다운로드, 광고 자동 차단 및 다중 계정 동기화, 화면 정리, 미디어 펼치기·마음에 들어요 복원, 팔로우 검색, 속도 제한 자동 재시도.
// @description:es     Suite de mejoras para X (Twitter): descarga de fotos/videos HD, bloqueo de anuncios y sincronización multicuenta, interfaz limpia, pestañas de medios/Me gusta, filtro y búsqueda de seguidos.
// @author       CDOccc
// @license      MIT
// @icon         https://abs.twimg.com/favicons/twitter.3.ico
// @match        https://x.com/*
// @match        https://twitter.com/*
// @match        https://mobile.x.com/*
// @match        https://mobile.twitter.com/*
// @run-at       document-start
// @noframes
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_setClipboard
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        GM_addValueChangeListener
// @grant        GM_xmlhttpRequest
// @grant        GM_download
// @connect      pbs.twimg.com
// @connect      video.twimg.com
// @connect      ton.twitter.com
// @connect      twimg.com
// @connect      x.com
// @connect      twitter.com
// ==/UserScript==

(function () {
  'use strict';

  const SCRIPT_VERSION = '3.3.5';
  const pageWin = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  const rawWin = pageWin && pageWin.wrappedJSObject ? pageWin.wrappedJSObject : pageWin;
  const hasExportFunction = typeof exportFunction === 'function';
  const IS_FIREFOX =
    typeof navigator !== 'undefined' && /\b(?:Firefox|Gecko\/\d+)\b/i.test(navigator.userAgent || '') &&
    !/\b(?:Chrome|Chromium|Edg|OPR|Safari)\b/i.test(navigator.userAgent || '');
  function getPageFunctionSource(fn) {
    if (typeof fn !== 'function') return '';
    try {
      if (
        rawWin &&
        rawWin.Function &&
        rawWin.Function.prototype &&
        typeof rawWin.Function.prototype.toString === 'function'
      ) {
        return String(rawWin.Function.prototype.toString.call(fn));
      }
    } catch (_) {}
    try {
      if (typeof fn.toString === 'function') {
        return String(fn.toString());
      }
    } catch (_) {}
    try {
      return String(Function.prototype.toString.call(fn));
    } catch (_) {}
    return '';
  }

  const INSTANCE_TOKEN = `${SCRIPT_VERSION}:${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

  function hasLegacyEnhancerStylesInDom() {
    try {
      if (typeof document === 'undefined' || !document) return false;
      if (
        document.getElementById('xenh-styles') ||
        document.getElementById('xenh-early-hide') ||
        document.getElementById('xenh-dynamic-hide')
      ) {
        return true;
      }
      const styleNodes = document.getElementsByTagName('style');
      for (let i = 0; i < styleNodes.length; i++) {
        const txt = styleNodes[i] && styleNodes[i].textContent;
        if (txt && txt.includes('#xenh-nav-entry')) return true;
      }
    } catch (_) {}
    return false;
  }

  // Cross-sandbox singleton guard: prevents two installed copies (e.g. different @namespace/@name
  // running in separate Tampermonkey/Violentmonkey sandboxes) from fighting over the sidebar DOM.
  function detectExistingInstance() {
    if (window.__X_ENHANCER_LOADED__) return 'same-sandbox';
    try {
      if (pageWin && pageWin.__X_ENHANCER_LOADED__) {
        return `pageWin:${String(pageWin.__X_ENHANCER_LOADED__)}`;
      }
    } catch (_) {}
    try {
      if (rawWin && rawWin !== pageWin && rawWin.__X_ENHANCER_LOADED__) {
        return `rawWin:${String(rawWin.__X_ENHANCER_LOADED__)}`;
      }
    } catch (_) {}
    try {
      const root = typeof document !== 'undefined' && document && document.documentElement;
      if (root) {
        const existingToken = root.getAttribute('data-xenh-instance');
        if (existingToken && existingToken !== INSTANCE_TOKEN) {
          return `dom-attr:${existingToken}`;
        }
      }
    } catch (_) {}
    // Also detect older copies (<= v3.3.0) that only set sandbox-local window.__X_ENHANCER_LOADED__
    try {
      const xhrOpen =
        rawWin &&
        rawWin.XMLHttpRequest &&
        rawWin.XMLHttpRequest.prototype &&
        rawWin.XMLHttpRequest.prototype.open;
      if (typeof xhrOpen === 'function') {
        const openSrc = getPageFunctionSource(xhrOpen);
        if (
          openSrc &&
          (openSrc.includes('inFlightFollowKey') || openSrc.includes('interceptorStats.xhrOpened'))
        ) {
          return 'legacy-xhr-hook';
        }
      }
    } catch (_) {}
    if (hasLegacyEnhancerStylesInDom()) return 'legacy-style';
    return '';
  }

  const existingInstanceReason = detectExistingInstance();
  if (existingInstanceReason) {
    try {
      console.warn(
        `[X-Enhancer] Duplicate instance detected (${existingInstanceReason}); skipping v${SCRIPT_VERSION} startup to prevent sidebar/UI conflicts. Please disable or remove older duplicate copies in your userscript manager.`
      );
    } catch (_) {}
    return;
  }
  window.__X_ENHANCER_LOADED__ = INSTANCE_TOKEN;
  try {
    if (pageWin && pageWin !== window) pageWin.__X_ENHANCER_LOADED__ = INSTANCE_TOKEN;
  } catch (_) {}
  try {
    if (rawWin && rawWin !== window && rawWin !== pageWin) {
      rawWin.__X_ENHANCER_LOADED__ = INSTANCE_TOKEN;
    }
  } catch (_) {}
  try {
    if (typeof document !== 'undefined' && document && document.documentElement) {
      document.documentElement.setAttribute('data-xenh-instance', INSTANCE_TOKEN);
    }
  } catch (_) {}

  function isElementNode(node) {
    return Boolean(node && node.nodeType === 1);
  }

  function exportToPage(fn) {
    return hasExportFunction ? exportFunction(fn, rawWin) : fn;
  }

  function getPageObjectKeys(obj) {
    if (!obj || typeof obj !== 'object') return [];
    try {
      const k = Object.keys(obj);
      if (k && k.length > 0) return k;
    } catch (_) {}
    try {
      if (rawWin && rawWin.Object && typeof rawWin.Object.keys === 'function') {
        const rk = rawWin.Object.keys(obj);
        if (rk && typeof rk.length === 'number') return rk;
      }
    } catch (_) {}
    return [];
  }

  // =========================================================================
  // 1. Storage & Extensible Configuration
  // =========================================================================
  const CONFIG_KEY = 'xenh_config_v2';
  const HISTORY_KEY = 'xenh_block_history_v1';
  const SHARED_AD_POOL_KEY = 'xenh_shared_ad_blocklist_v1';
  const ACCOUNT_SYNC_MAP_KEY = 'xenh_account_sync_map_v1';
  const RATE_LIMIT_STORE_KEY = 'xenh_rate_limit_store_v1';
  const RATE_LIMIT_LOCK_KEY = 'xenh_rate_limit_lock_v1';
  const LIKES_GQL_CACHE_KEY = 'xenh_likes_gql_cache_v1';
  const DOWNLOADED_MEDIA_KEY = 'xenh_downloaded_media_v1';
  const SYNC_PING_KEY = 'xenh_sync_ping_v1';
  const SUPPORTED_LOCALES = Object.freeze(['auto', 'zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es']);
  const HAS_GM_VALUE_LISTENER = typeof GM_addValueChangeListener === 'function';
  const MAX_DOWNLOADED_MEDIA_KEYS = 5000;
  const MAX_SHARED_AD_POOL = 5000;
  const MAX_RETRY_QUEUE_PER_ACCOUNT = 200;
  const MAX_RETRY_DONE_PER_ACCOUNT = 30;
  const TAB_INSTANCE_ID = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const LEGACY_KEYS = {
    hideFollowing: 'xenh_hide_following',
    enableCopyBtn: 'xenh_enable_copy_btn',
    enableFullListFix: 'xenh_enable_full_list_fix',
  };

  const SIDEBAR_FALLBACK_LABELS = Object.freeze({
    home: '主页',
    explore: '探索',
    notifications: '通知',
    connect_follow: '关注',
    messages: '私信',
    calls: '呼叫',
    grok: 'Grok',
    bookmarks: '书签',
    history: '历史',
    articles: '文章',
    lists: '列表',
    communities: '社群',
    premium: 'Premium',
    follow_requests: '关注请求',
    verified_orgs: '已认证组织',
    jobs: '工作机会',
    creator_studio: '创作者工作室',
    profile: '个人资料',
    more: '更多',
  });

  const RIGHT_SIDEBAR_FALLBACK_LABELS = Object.freeze({
    premium_upsell: '订阅 Premium',
    live_on_x: 'X 上的直播',
    whats_happening: '有什么新鲜事',
    who_to_follow: '推荐关注',
    todays_news: '今日新闻',
    relevant_people: '相关用户',
    grok_upsell: 'Grok 推广',
    grok_drawer: '右下角 Grok',
    chat_drawer: '右下角私信',
  });

  const TWEET_BUTTON_FALLBACK_LABELS = Object.freeze({
    grok_explain: 'Grok 解释',
    reply: '回复',
    retweet: '转帖',
    like: '喜欢',
    views: '浏览量',
    bookmark: '书签',
    share: '分享',
  });

  const TWEET_BUTTON_PRESET_KEYS = Object.freeze([
    'grok_explain',
    'reply',
    'retweet',
    'like',
    'views',
    'bookmark',
    'share',
  ]);

  const DEFAULT_CONFIG = Object.freeze({
    language: 'auto', // auto | zh-CN | zh-TW | en | ja | ko | es
    enableCopyBtn: true,
    enableMediaDownloadBtn: true, // 默认开启：带图片/视频的帖子右下角显示下载按钮
    forceMaxMediaQuality: true, // 默认开启：图片与视频默认用最高规格显示
    enableQuickBlockBtn: true,
    hideGrokExplainBtn: false, // 与 hiddenTweetButtons.grok_explain 双向同步
    autoShowSensitiveContent: false, // 默认关闭，需用户在控制面板手动开启
    hideBlockedTweetsInDom: true,
    enableFollowFilterBar: true,
    hideFollowing: false,
    enableFullListFix: true,
    expandProfileMediaTabs: true, // 默认开启：摊开个人主页「媒体」中的视频/照片/直播，无内容自动隐藏
    restoreProfileLikesTab: false, // 默认关闭：在自己个人主页「转帖」右侧恢复「喜欢」标签页
    profileLikesAutoplayVideos: true, // 默认开启：喜欢页视频刷到自动播放，滚出视口立即暂停并释放缓存
    hideNavControlPanelEntry: false, // 默认关闭：隐藏左侧栏「增强设置」入口（隐藏后通过油猴菜单打开）
    hideWhatsHappeningAds: false, // 默认关闭：屏蔽右侧栏「有什么新鲜事」中的广告
    hideProfileVerifyUpsell: false, // 默认关闭：隐藏个人主页「你尚未通过认证」等升级认证推广卡片
    autoBlockUnfollowedAds: false, // 默认关闭，需用户在控制面板手动开启
    showAutoBlockToast: true,
    syncAdBlocksAcrossAccounts: false, // 默认关闭：跨账号自动批量屏蔽属于自动化写操作，需用户手动开启
    syncSkipFollowing: true,
    enableRateLimitAutoRetry: true, // 默认开启：限频后记录队列并在 CD 到期后自动重试（按账号严格隔离）
    retryFollowOnRateLimit: true, // 关注 / 取消关注限频后自动记录并重试
    retryBlockOnRateLimit: true, // 屏蔽 / 取消屏蔽限频后自动记录并重试
    autoResumeFollowListAfterCd: true, // 关注列表加载撞 429 后等待 CD 自动续载
    hiddenTweetButtons: Object.freeze({}),
    hiddenSidebarItems: Object.freeze({}),
    hiddenRightSidebarItems: Object.freeze({}),
  });

  function sanitizeHiddenMap(raw, fallbackLabels) {
    const out = {};
    if (Array.isArray(raw)) {
      for (const k of raw) {
        const key = String(k || '').trim();
        if (key) out[key] = fallbackLabels[key] || key;
      }
      return out;
    }
    if (raw && typeof raw === 'object') {
      for (const [k, v] of Object.entries(raw)) {
        const key = String(k || '').trim();
        if (!key || !v) continue;
        out[key] = typeof v === 'string' && v.trim() ? v.trim() : fallbackLabels[key] || key;
      }
    }
    return out;
  }

  function sanitizeHiddenSidebarItems(raw) {
    return sanitizeHiddenMap(raw, SIDEBAR_FALLBACK_LABELS);
  }

  function sanitizeHiddenRightSidebarItems(raw) {
    return sanitizeHiddenMap(raw, RIGHT_SIDEBAR_FALLBACK_LABELS);
  }

  function sanitizeHiddenTweetButtons(raw) {
    return sanitizeHiddenMap(raw, TWEET_BUTTON_FALLBACK_LABELS);
  }

  function createDefaultConfig() {
    return {
      ...DEFAULT_CONFIG,
      hiddenTweetButtons: {},
      hiddenSidebarItems: {},
      hiddenRightSidebarItems: {},
    };
  }

  function mergeConfigInto(target, parsed) {
    if (!parsed || typeof parsed !== 'object') return;
    for (const k of Object.keys(DEFAULT_CONFIG)) {
      if (k === 'language') {
        if (typeof parsed[k] === 'string' && SUPPORTED_LOCALES.includes(parsed[k])) {
          target.language = parsed[k];
        }
      } else if (k === 'hiddenTweetButtons') {
        if (parsed[k] !== undefined) {
          target.hiddenTweetButtons = sanitizeHiddenTweetButtons(parsed[k]);
        }
      } else if (k === 'hiddenSidebarItems') {
        if (parsed[k] !== undefined) {
          target.hiddenSidebarItems = sanitizeHiddenSidebarItems(parsed[k]);
        }
      } else if (k === 'hiddenRightSidebarItems') {
        if (parsed[k] !== undefined) {
          target.hiddenRightSidebarItems = sanitizeHiddenRightSidebarItems(parsed[k]);
        }
      } else if (typeof parsed[k] === typeof DEFAULT_CONFIG[k]) {
        target[k] = parsed[k];
      }
    }
    // Keep legacy hideGrokExplainBtn seamlessly synchronized with hiddenTweetButtons.grok_explain
    if (parsed.hiddenTweetButtons !== undefined) {
      target.hideGrokExplainBtn = Boolean(target.hiddenTweetButtons.grok_explain);
    } else if (parsed.hideGrokExplainBtn === true) {
      target.hiddenTweetButtons = {
        ...(target.hiddenTweetButtons || {}),
        grok_explain: TWEET_BUTTON_FALLBACK_LABELS.grok_explain,
      };
    } else if (parsed.hideGrokExplainBtn === false && target.hiddenTweetButtons) {
      delete target.hiddenTweetButtons.grok_explain;
    }
  }

  function storageGetRaw(key, options) {
    let gmAvailable = false;
    try {
      if (typeof GM_getValue === 'function') {
        gmAvailable = true;
        const v = GM_getValue(key, undefined);
        if (v !== undefined) return v;
      }
    } catch (_) {
      gmAvailable = false;
    }
    // Security: when GM storage is available, never fall back to x.com's shared localStorage
    // for uninitialized keys (page scripts could seed untrusted config / retry tasks there).
    if (!gmAvailable || (options && options.allowLegacyLocalStorage === true)) {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) return raw;
      } catch (_) {}
    }
    return undefined;
  }

  function storageSetRaw(key, val, options) {
    // GM storage is private to the userscript; mirroring into x.com's localStorage would expose
    // config / block history to X's own scripts and double-fire cross-tab listeners. Only fall
    // back to localStorage when GM storage is unavailable (or a caller explicitly opts in).
    const mirrorLocalStorage = Boolean(options && options.mirrorLocalStorage === true);
    let savedToGm = false;
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(key, val);
        savedToGm = true;
      }
    } catch (_) {}
    if (!savedToGm || mirrorLocalStorage) {
      try {
        localStorage.setItem(key, typeof val === 'string' ? val : JSON.stringify(val));
      } catch (_) {}
    } else if (!HAS_GM_VALUE_LISTENER && key !== RATE_LIMIT_LOCK_KEY && key !== LIKES_GQL_CACHE_KEY) {
      // Managers with GM_setValue but without GM_addValueChangeListener (e.g. Safari Userscripts /
      // AdGuard / Greasemonkey): emit an opaque key+timestamp ping in localStorage so sibling tabs
      // reload from private GM storage without leaking any payload to x.com.
      try {
        localStorage.setItem(SYNC_PING_KEY, `${key}:${Date.now()}:${TAB_INSTANCE_ID}`);
      } catch (_) {}
    }
  }

  function loadConfig() {
    const merged = createDefaultConfig();
    const raw = storageGetRaw(CONFIG_KEY);
    if (raw !== undefined) {
      try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (parsed && typeof parsed === 'object') {
          mergeConfigInto(merged, parsed);
          return merged;
        }
      } catch (_) {}
    }
    // Migrate v1.x keys seamlessly if present
    for (const [cfgKey, oldKey] of Object.entries(LEGACY_KEYS)) {
      const oldVal = storageGetRaw(oldKey, { allowLegacyLocalStorage: true });
      if (oldVal !== undefined) {
        merged[cfgKey] = oldVal === true || oldVal === 'true' || oldVal === '1';
      }
    }
    return merged;
  }

  function saveConfig(cfg) {
    const snapshot = {};
    for (const k of Object.keys(DEFAULT_CONFIG)) {
      if (k === 'language') {
        snapshot[k] = SUPPORTED_LOCALES.includes(cfg[k]) ? cfg[k] : 'auto';
      } else if (k === 'hiddenTweetButtons') {
        snapshot[k] = sanitizeHiddenTweetButtons(cfg[k]);
      } else if (k === 'hiddenSidebarItems') {
        snapshot[k] = sanitizeHiddenSidebarItems(cfg[k]);
      } else if (k === 'hiddenRightSidebarItems') {
        snapshot[k] = sanitizeHiddenRightSidebarItems(cfg[k]);
      } else {
        snapshot[k] = cfg[k];
      }
    }
    // Single source of truth: hiddenTweetButtons.grok_explain drives hideGrokExplainBtn
    snapshot.hideGrokExplainBtn = Boolean(
      snapshot.hiddenTweetButtons && snapshot.hiddenTweetButtons.grok_explain
    );
    cfg.hideGrokExplainBtn = snapshot.hideGrokExplainBtn;
    storageSetRaw(CONFIG_KEY, JSON.stringify(snapshot));
  }

  function loadBlockHistory() {
    const raw = storageGetRaw(HISTORY_KEY);
    if (!raw) return [];
    try {
      const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return Array.isArray(arr) ? arr.slice(0, 100) : [];
    } catch (_) {
      return [];
    }
  }

  function saveBlockHistory(list) {
    storageSetRaw(HISTORY_KEY, JSON.stringify(list.slice(0, 100)));
  }

  function loadSharedAdPool(seedHistory) {
    const pool = {};
    const raw = storageGetRaw(SHARED_AD_POOL_KEY);
    if (raw) {
      try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          for (const [uid, item] of Object.entries(parsed)) {
            if (!uid || !item || typeof item !== 'object') continue;
            pool[String(uid)] = {
              userId: String(item.userId || uid),
              screenName: sanitizeScreenName(item.screenName),
              name: String(item.name || '').slice(0, 100),
              ts: Number(item.ts) || Date.now(),
              sourceHandle: sanitizeScreenName(item.sourceHandle),
            };
          }
        }
      } catch (_) {}
    }
    // One-time migration: only seed from blockHistory when SHARED_AD_POOL_KEY has never been
    // initialized in storage yet (raw === undefined), so clearing the pool stays cleared.
    if (raw === undefined && Array.isArray(seedHistory)) {
      let seeded = false;
      for (const h of seedHistory) {
        if (h && h.reason === 'auto_ad' && h.userId && !pool[String(h.userId)]) {
          pool[String(h.userId)] = {
            userId: String(h.userId),
            screenName: String(h.screenName || ''),
            name: String(h.name || ''),
            ts: Number(h.ts) || Date.now(),
            sourceHandle: '',
          };
          seeded = true;
        }
      }
      if (seeded) saveSharedAdPool(pool, { replace: true });
    }
    return pool;
  }

  let stateInitialized = false;

  function pruneAccountSyncMap(validPool) {
    if (!stateInitialized || !state.accountSyncMap || typeof state.accountSyncMap !== 'object') return;
    saveAccountSyncMap(state.accountSyncMap, { pruneValidPool: validPool });
  }

  function saveSharedAdPool(pool, options) {
    const replace = Boolean(options && options.replace === true);
    const removedUids =
      options && Array.isArray(options.removedUids) ? options.removedUids.map(String) : [];
    const addedEntries = options && options.addedEntries && typeof options.addedEntries === 'object'
      ? options.addedEntries
      : null;
    let merged = {};
    if (replace) {
      merged = { ...(pool || {}) };
    } else {
      const latest = loadSharedAdPool();
      if (addedEntries) {
        merged = { ...latest, ...addedEntries };
      } else if (removedUids.length > 0 && !(options && options.alsoMergePool)) {
        merged = { ...latest };
      } else {
        merged = { ...latest, ...(pool || {}) };
      }
      for (const uid of removedUids) {
        delete merged[uid];
      }
    }
    let target = merged;
    const entries = Object.values(merged);
    if (entries.length > MAX_SHARED_AD_POOL) {
      entries.sort((a, b) => (b.ts || 0) - (a.ts || 0));
      target = {};
      for (const e of entries.slice(0, MAX_SHARED_AD_POOL)) {
        target[e.userId] = e;
      }
    }
    if (stateInitialized) {
      state.sharedAdBlockPool = target;
    }
    storageSetRaw(SHARED_AD_POOL_KEY, JSON.stringify(target), { mirrorLocalStorage: false });
    if (stateInitialized && (entries.length > MAX_SHARED_AD_POOL || entries.length === 0)) {
      pruneAccountSyncMap(target);
    }
  }

  function loadAccountSyncMap() {
    const raw = storageGetRaw(ACCOUNT_SYNC_MAP_KEY);
    if (!raw) return {};
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveAccountSyncMap(map, options) {
    const latest = loadAccountSyncMap();
    const src = map && typeof map === 'object' ? map : {};
    const validPool = options && options.pruneValidPool ? options.pruneValidPool : null;
    const unblockedAcct = options && options.unblockedAccountUid ? String(options.unblockedAccountUid) : '';
    const unblockedUid = options && options.unblockedTargetUid ? String(options.unblockedTargetUid) : '';
    const syncedAcct = options && options.syncedAccountUid ? String(options.syncedAccountUid) : '';
    const syncedUid = options && options.syncedTargetUid ? String(options.syncedTargetUid) : '';

    const allAccounts = new Set([...Object.keys(latest), ...Object.keys(src)]);
    const out = {};
    for (const acctUid of allAccounts) {
      if (!acctUid) continue;
      const a = latest[acctUid] && typeof latest[acctUid] === 'object' ? latest[acctUid] : {};
      const b = src[acctUid] && typeof src[acctUid] === 'object' ? src[acctUid] : {};
      const syncedIds = {
        ...(a.syncedIds && typeof a.syncedIds === 'object' ? a.syncedIds : {}),
        ...(b.syncedIds && typeof b.syncedIds === 'object' ? b.syncedIds : {}),
      };
      const skippedIds = {
        ...(a.skippedIds && typeof a.skippedIds === 'object' ? a.skippedIds : {}),
        ...(b.skippedIds && typeof b.skippedIds === 'object' ? b.skippedIds : {}),
      };
      if (acctUid === unblockedAcct && unblockedUid) {
        delete syncedIds[unblockedUid];
        skippedIds[unblockedUid] = 'unblocked';
      }
      if (acctUid === syncedAcct && syncedUid) {
        delete skippedIds[syncedUid];
      }
      for (const uid of Object.keys(syncedIds)) {
        if (skippedIds[uid] === 'unblocked') {
          // Preserve cross-tab unblock tombstones so stale tabs never resurrect unblocked entries
          if (!(acctUid === syncedAcct && uid === syncedUid)) {
            delete syncedIds[uid];
          }
        } else if (skippedIds[uid]) {
          delete skippedIds[uid];
        }
      }
      if (validPool) {
        for (const uid of Object.keys(syncedIds)) {
          if (!validPool[uid]) delete syncedIds[uid];
        }
        for (const uid of Object.keys(skippedIds)) {
          if (!validPool[uid]) delete skippedIds[uid];
        }
      }
      out[acctUid] = {
        handle: String(b.handle || a.handle || ''),
        syncedIds,
        skippedIds,
      };
    }
    if (stateInitialized) {
      state.accountSyncMap = out;
    }
    storageSetRaw(ACCOUNT_SYNC_MAP_KEY, JSON.stringify(out), { mirrorLocalStorage: false });
  }

  function ensureAccountSyncRecord(accountUid) {
    const key = String(accountUid || '');
    if (!key) return null;
    if (!state.accountSyncMap[key] || typeof state.accountSyncMap[key] !== 'object') {
      state.accountSyncMap[key] = { handle: '', syncedIds: {}, skippedIds: {} };
    }
    const rec = state.accountSyncMap[key];
    if (!rec.syncedIds || typeof rec.syncedIds !== 'object') rec.syncedIds = {};
    if (!rec.skippedIds || typeof rec.skippedIds !== 'object') rec.skippedIds = {};
    return rec;
  }

  function sanitizeRateLimitStore(raw) {
    const out = { byAccount: {} };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    const src = raw.byAccount && typeof raw.byAccount === 'object' ? raw.byAccount : {};
    const now = Date.now();
    for (const [acctUid, bucket] of Object.entries(src)) {
      const uid = String(acctUid || '').trim();
      if (!/^\d+$/.test(uid) || !bucket || typeof bucket !== 'object') continue;
      const cleanCooldowns = {};
      if (bucket.cooldowns && typeof bucket.cooldowns === 'object') {
        for (const [ck, cv] of Object.entries(bucket.cooldowns)) {
          if (!cv || typeof cv !== 'object') continue;
          const until = Number(cv.until) || 0;
          // Drop stale cooldowns older than 24h
          if (until <= 0 || now - until > 24 * 3600_000) continue;
          cleanCooldowns[ck] = {
            until,
            strikes: Math.max(0, Number(cv.strikes) || 0),
            source: String(cv.source || ''),
            reason: String(cv.reason || '').slice(0, 120),
            updatedAt: Number(cv.updatedAt) || now,
          };
        }
      }
      const cleanQueue = [];
      const seenIds = new Set();
      if (Array.isArray(bucket.queue)) {
        for (const item of bucket.queue) {
          if (!item || typeof item !== 'object') continue;
          const category = item.category === 'block' ? 'block' : item.category === 'follow' ? 'follow' : '';
          const action = item.action === 'destroy' ? 'destroy' : item.action === 'create' ? 'create' : '';
          const targetUserId = String(item.targetUserId || '').trim();
          const ownerUid = String(item.accountUid || uid).trim();
          // Strict ownership integrity: never allow an item whose accountUid mismatches its bucket
          if (!category || !action || !/^\d+$/.test(targetUserId) || ownerUid !== uid) continue;
          const id = `${category}:${targetUserId}`;
          if (seenIds.has(id)) continue;
          seenIds.add(id);
          cleanQueue.push({
            id,
            category,
            action,
            targetUserId,
            screenName: String(item.screenName || '').trim().replace(/^@/, '').slice(0, 32),
            name: String(item.name || '').slice(0, 80),
            accountUid: uid,
            accountHandle: String(item.accountHandle || bucket.handle || '').trim().replace(/^@/, '').slice(0, 32),
            reason: String(item.reason || 'native').slice(0, 32),
            createdAt: Number(item.createdAt) || now,
            updatedAt: Number(item.updatedAt) || now,
            retryAt: Number(item.retryAt) || now,
            attempts: Math.max(0, Number(item.attempts) || 0),
            maxAttempts: Math.max(1, Math.min(10, Number(item.maxAttempts) || 5)),
            lastError: String(item.lastError || '').slice(0, 160),
            status: item.status === 'paused' ? 'paused' : 'pending',
          });
          if (cleanQueue.length >= MAX_RETRY_QUEUE_PER_ACCOUNT) break;
        }
      }
      const cleanDone = [];
      if (Array.isArray(bucket.recentDone)) {
        for (const d of bucket.recentDone.slice(0, MAX_RETRY_DONE_PER_ACCOUNT)) {
          if (!d || typeof d !== 'object') continue;
          const category = d.category === 'block' ? 'block' : d.category === 'follow' ? 'follow' : '';
          const action = d.action === 'destroy' ? 'destroy' : d.action === 'create' ? 'create' : '';
          const targetUserId = String(d.targetUserId || '').trim();
          if (!category || !action || !/^\d+$/.test(targetUserId)) continue;
          cleanDone.push({
            category,
            action,
            targetUserId,
            screenName: String(d.screenName || '').trim().replace(/^@/, '').slice(0, 32),
            doneAt: Number(d.doneAt) || now,
            attempts: Math.max(1, Number(d.attempts) || 1),
          });
        }
      }
      out.byAccount[uid] = {
        accountUid: uid,
        handle: String(bucket.handle || '').trim().replace(/^@/, '').slice(0, 32),
        cooldowns: cleanCooldowns,
        queue: cleanQueue,
        recentDone: cleanDone,
      };
    }
    return out;
  }

  function loadRateLimitStore() {
    const raw = storageGetRaw(RATE_LIMIT_STORE_KEY);
    if (!raw) return { byAccount: {} };
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return sanitizeRateLimitStore(parsed);
    } catch (_) {
      return { byAccount: {} };
    }
  }

  function saveRateLimitStore(store) {
    storageSetRaw(RATE_LIMIT_STORE_KEY, JSON.stringify(store), { mirrorLocalStorage: false });
  }

  function ensureRateLimitAccountBucket(accountUid, handleHint) {
    const uid = String(accountUid || '').trim();
    if (!/^\d+$/.test(uid)) return null;
    if (!state.rateLimitStore || typeof state.rateLimitStore !== 'object') {
      state.rateLimitStore = { byAccount: {} };
    }
    if (!state.rateLimitStore.byAccount || typeof state.rateLimitStore.byAccount !== 'object') {
      state.rateLimitStore.byAccount = {};
    }
    let bucket = state.rateLimitStore.byAccount[uid];
    if (!bucket || typeof bucket !== 'object') {
      bucket = {
        accountUid: uid,
        handle: '',
        cooldowns: {},
        queue: [],
        recentDone: [],
      };
      state.rateLimitStore.byAccount[uid] = bucket;
    }
    if (!bucket.cooldowns || typeof bucket.cooldowns !== 'object') bucket.cooldowns = {};
    if (!Array.isArray(bucket.queue)) bucket.queue = [];
    if (!Array.isArray(bucket.recentDone)) bucket.recentDone = [];
    const cleanHandle = String(handleHint || '').trim().replace(/^@/, '');
    if (cleanHandle && bucket.handle !== cleanHandle) {
      bucket.handle = cleanHandle;
    }
    return bucket;
  }

  function loadLikesGqlCache() {
    const raw = storageGetRaw(LIKES_GQL_CACHE_KEY);
    if (!raw) return null;
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (parsed && typeof parsed === 'object' && parsed.queryId) {
        return {
          opName: String(parsed.opName || 'Likes'),
          queryId: String(parsed.queryId || ''),
          features: typeof parsed.features === 'string' ? parsed.features : '',
          fieldToggles: typeof parsed.fieldToggles === 'string' ? parsed.fieldToggles : '',
          sampleVars:
            parsed.sampleVars && typeof parsed.sampleVars === 'object' ? parsed.sampleVars : null,
          ts: Number(parsed.ts) || 0,
        };
      }
    } catch (_) {}
    return null;
  }

  function saveLikesGqlCache(info) {
    if (!info || !info.queryId) return;
    storageSetRaw(LIKES_GQL_CACHE_KEY, JSON.stringify(info), { mirrorLocalStorage: false });
  }

  function loadDownloadedMediaSet() {
    const out = new Set();
    const raw = storageGetRaw(DOWNLOADED_MEDIA_KEY);
    if (!raw) return out;
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed)) {
        const start = Math.max(0, parsed.length - MAX_DOWNLOADED_MEDIA_KEYS);
        for (let i = start; i < parsed.length; i++) {
          const k = String(parsed[i] || '').trim();
          if (k) out.add(k);
        }
      }
    } catch (_) {}
    return out;
  }

  function saveDownloadedMediaSet(set) {
    if (!set) return;
    const merged = loadDownloadedMediaSet();
    for (const k of set) {
      if (k) merged.add(k);
    }
    let arr = Array.from(merged);
    if (arr.length > MAX_DOWNLOADED_MEDIA_KEYS) {
      arr = arr.slice(arr.length - MAX_DOWNLOADED_MEDIA_KEYS);
    }
    if (stateInitialized) {
      state.downloadedMediaSet = new Set(arr);
    }
    storageSetRaw(DOWNLOADED_MEDIA_KEY, JSON.stringify(arr), { mirrorLocalStorage: false });
  }

  const initialHistory = loadBlockHistory();
  const initialSharedPool = loadSharedAdPool(initialHistory);
  const state = {
    config: loadConfig(),
    blockHistory: initialHistory,
    sharedAdBlockPool: initialSharedPool,
    accountSyncMap: loadAccountSyncMap(),
    rateLimitStore: loadRateLimitStore(),
    rateLimitRunGeneration: 0,
    rateLimitDraining: false,
    recentUserActionHints: new Map(), // targetUid -> { screenName, name, ts }
    currentAccountUid: '',
    followingCacheByUid: new Map(), // uid -> { ts, followingSet, blockingSet }
    syncRunning: false,
    syncCancelRequested: false,
    syncStatusText: '',
    syncProgress: { done: 0, total: 0, currentHandle: '' },
    showPoolImportBox: false,
    currentFollowRouteKey: '',
    followSearchQuery: '',
    followSearchHandle: '',
    followUsersByRoute: new Map(), // `${routeHandle}:${op}` -> Map<key, userRecord>
    followRouteMeta: new Map(), // `${routeHandle}:${op}` -> { lastUrl, op, routeHandle, targetUid, bottomCursor, hasValidNextCursor, reachedEnd }
    followStatusOverrides: new Map(), // uid -> { following, pending } from in-search follow/unfollow actions
    followSearchLoadingKey: '',
    followSearchPumpKey: '',
    followSearchStopRequested: false,
    followSearchError: '',
    lastFollowSearchRenderSig: '',
    followNativeXhrState: new Map(), // `${routeHandle}:${op}` -> { inFlight, seq, lastStatus, lastAt }
    capturedExtraHeaders: {}, // latest native x-xp-forwarded-for / x-client-uuid
    newlyFollowedIds: new Set(),
    followScrollBookmarks: new Map(), // routeKey -> { routeKey, routeIndexKey, scrollY, anchors, totalIndexed, hideFollowingWasEffective, fromClick, savedAt, leftAt, pendingRestore }
    lastFollowVisitedUser: null, // { routeKey, uid, handle, at }
    activeFollowRouteKey: '',
    apiStatsByOp: new Map(), // key: `${routeHandle}:${op}:${targetUid}`
    capturedBearer:
      'Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA',
    blockedUserIds: new Set(),
    unblockedInSession: new Set(), // Prevent auto-reblocking someone user just unblocked
    adQueue: [],
    adQueuedIds: new Set(),
    adQueueRunning: false,
    adFailedUntil: new Map(), // uid -> { until, count } exponential back-off after non-429 failures
    adQueueGeneration: 0, // bumped on account switch so in-flight drains abandon stale jobs
    rateLimitedUntil: 0,
    activePanelTab: 'tweets',
    panelOpen: false,
    sidebarAdNotice: null,
    mediaQueryIds: {
      UserVideoTimeline: '',
      UserPhotoTimeline: '',
      UserLiveTimeline: '',
    },
    mediaQueryMeta: {},
    webpackMediaScanned: false,
    capturedTimelineFeatures: '',
    capturedTimelineFieldToggles: '',
    capturedGqlBase: '',
    profileUserByHandle: new Map(), // lowerScreenName -> { userId, screenName, mediaCount, statusesCount, protected, following, blocking, blockedBy, ts }
    profileUserById: new Map(), // userId -> same object
    profileMediaCache: new Map(), // userId -> { userId, screenName, ts, status, results: { videos, photos, live }, inFlight, liveEnabled }
    nativeActiveTabTemplate: null, // cached native active tab classes + indicator element for 1:1 style fidelity
    mediaProbeRateLimitedUntil: 0,
    downloadedMediaSet: loadDownloadedMediaSet(),
    downloadedMediaEpoch: 1,
    likesGqlCache: loadLikesGqlCache(),
    likesActionQueryIds: {
      Likes: '',
      FavoriteTweet: '',
      UnfavoriteTweet: '',
      CreateBookmark: '',
      DeleteBookmark: '',
    },
    likesQueryMeta: {},
    webpackLikesScannedCount: 0,
    inlineLikes: {
      accountUid: '',
      handle: '',
      items: [],
      seenIds: new Set(),
      bottomCursor: '',
      loading: false,
      reachedEnd: false,
      error: '',
      errorKind: '',
      loadedAt: 0,
      savedScrollY: 0,
      generation: 0,
      needsScrollRestore: false,
    },
  };
  stateInitialized = true;

  // Privacy: older versions mirrored config + block history into x.com's localStorage, where
  // X's own scripts can read them. Drop those copies whenever GM storage is available.
  try {
    if (typeof GM_getValue === 'function') {
      const cleanupKeys = [
        CONFIG_KEY,
        HISTORY_KEY,
        SHARED_AD_POOL_KEY,
        ACCOUNT_SYNC_MAP_KEY,
        RATE_LIMIT_STORE_KEY,
        RATE_LIMIT_LOCK_KEY,
        LIKES_GQL_CACHE_KEY,
        DOWNLOADED_MEDIA_KEY,
        ...Object.values(LEGACY_KEYS),
      ];
      for (const k of cleanupKeys) {
        if (localStorage.getItem(k) !== null) {
          localStorage.removeItem(k);
        }
      }
    }
  } catch (_) {}

  function updateConfigKey(key, value) {
    if (!(key in DEFAULT_CONFIG)) return;
    if (key === 'hideGrokExplainBtn') {
      const next = { ...(state.config.hiddenTweetButtons || {}) };
      if (value) next.grok_explain = TWEET_BUTTON_FALLBACK_LABELS.grok_explain;
      else delete next.grok_explain;
      state.config.hiddenTweetButtons = next;
    }
    state.config[key] = value;
    saveConfig(state.config);
    onConfigChanged(key, {});
  }

  const RIGHT_SIDEBAR_CSS_KEYS = Object.freeze([
    'premium_upsell',
    'grok_upsell',
    'live_on_x',
    'whats_happening',
    'who_to_follow',
    'todays_news',
    'relevant_people',
  ]);

  let dynamicHideStyleNode = null;

  function escapeCssAttrValue(val) {
    return String(val || '')
      .replace(/[\r\n\f\0]/g, '')
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"');
  }

  function syncDynamicHideStyles() {
    if (!document.documentElement) return;
    const leftHidden = state.config.hiddenSidebarItems || {};
    const rules = [];
    for (const key of Object.keys(leftHidden)) {
      if (!leftHidden[key]) continue;
      if (key.startsWith('testid:')) {
        const tid = key.slice(7).trim();
        if (tid && /^[A-Za-z0-9_.:-]+$/.test(tid)) {
          rules.push(
            `header[role="banner"] [data-testid="${escapeCssAttrValue(tid)}"] { display: none !important; }`
          );
        }
      } else if (key.startsWith('path:')) {
        const p = key.slice(5).trim();
        if (p && p.startsWith('/') && p !== '/' && p !== '/home' && !/[\r\n\f\0"'<>\\{}]/.test(p)) {
          rules.push(
            `header[role="banner"] nav a[href="${escapeCssAttrValue(p)}"] { display: none !important; }`
          );
        }
      }
    }
    const cssText = rules.join('\n');
    if (!cssText) {
      if (dynamicHideStyleNode && dynamicHideStyleNode.parentNode) {
        dynamicHideStyleNode.parentNode.removeChild(dynamicHideStyleNode);
      }
      dynamicHideStyleNode = null;
      return;
    }
    let node = dynamicHideStyleNode;
    if (!node || !node.isConnected) {
      node = document.getElementById('xenh-dynamic-hide');
    }
    if (!node) {
      node = document.createElement('style');
      node.id = 'xenh-dynamic-hide';
      node.setAttribute('data-xenh-own', '1');
      (document.head || document.documentElement).appendChild(node);
    }
    if (node.textContent !== cssText) {
      node.textContent = cssText;
    }
    dynamicHideStyleNode = node;
  }

  function syncRootConfigClasses() {
    if (document.documentElement) {
      const root = document.documentElement;
      const leftHidden = state.config.hiddenSidebarItems || {};
      const rightHidden = state.config.hiddenRightSidebarItems || {};
      const tweetBtns = state.config.hiddenTweetButtons || {};
      const hideGrok = Boolean(state.config.hideGrokExplainBtn || tweetBtns.grok_explain);
      root.classList.toggle('xenh-hide-grok-explain', hideGrok);
      root.classList.toggle('xenh-hide-btn-reply', Boolean(tweetBtns.reply));
      root.classList.toggle('xenh-hide-btn-retweet', Boolean(tweetBtns.retweet));
      root.classList.toggle('xenh-hide-btn-like', Boolean(tweetBtns.like));
      root.classList.toggle('xenh-hide-btn-views', Boolean(tweetBtns.views));
      root.classList.toggle('xenh-hide-btn-bookmark', Boolean(tweetBtns.bookmark));
      root.classList.toggle('xenh-hide-btn-share', Boolean(tweetBtns.share));
      root.classList.toggle(
        'xenh-auto-show-sensitive',
        Boolean(state.config.autoShowSensitiveContent)
      );
      root.classList.toggle(
        'xenh-hide-nav-entry',
        Boolean(state.config.hideNavControlPanelEntry)
      );
      root.classList.toggle(
        'xenh-hide-trend-ads',
        Boolean(state.config.hideWhatsHappeningAds)
      );
      root.classList.toggle(
        'xenh-hide-profile-verify-upsell',
        Boolean(state.config.hideProfileVerifyUpsell)
      );
      root.classList.toggle(
        'xenh-hide-grok-drawer',
        Boolean(rightHidden.grok_drawer)
      );
      root.classList.toggle(
        'xenh-hide-chat-drawer',
        Boolean(rightHidden.chat_drawer)
      );
      for (const key of Object.keys(SIDEBAR_FALLBACK_LABELS)) {
        root.classList.toggle(`xenh-hide-nav-${key}`, Boolean(leftHidden[key]));
      }
      for (const key of RIGHT_SIDEBAR_CSS_KEYS) {
        root.classList.toggle(`xenh-hide-right-${key}`, Boolean(rightHidden[key]));
      }
      syncDynamicHideStyles();
      syncFollowFilterRootClass();
    }
  }

  function onConfigChanged(changedKey, options) {
    syncRootConfigClasses();
    if ((changedKey === 'enableCopyBtn' || changedKey === 'all') && !state.config.enableCopyBtn) {
      document.querySelectorAll('[data-xenh-copy-wrap="1"]').forEach((el) => el.remove());
    }
    if (
      (changedKey === 'enableMediaDownloadBtn' || changedKey === 'all') &&
      !state.config.enableMediaDownloadBtn
    ) {
      document.querySelectorAll('[data-xenh-dl-wrap="1"]').forEach((el) => el.remove());
    }
    if ((changedKey === 'enableQuickBlockBtn' || changedKey === 'all') && !state.config.enableQuickBlockBtn) {
      document.querySelectorAll('[data-xenh-block-wrap="1"]').forEach((el) => el.remove());
    }
    if (changedKey === 'hideNavControlPanelEntry' || changedKey === 'all') {
      ensureControlPanelEntry();
    }
    if ((changedKey === 'enableFollowFilterBar' || changedKey === 'all') && !state.config.enableFollowFilterBar) {
      removeFollowFilterUI();
      state.followSearchQuery = '';
      state.followSearchStopRequested = true;
      clearFollowSearchOverlay();
    }
    if ((changedKey === 'hideBlockedTweetsInDom' || changedKey === 'all') && !state.config.hideBlockedTweetsInDom) {
      document.querySelectorAll('.xenh-blocked-tweet-cell').forEach((el) => {
        el.classList.remove('xenh-blocked-tweet-cell');
      });
    }
    if (changedKey === 'hideFollowing' || changedKey === 'all') {
      state.newlyFollowedIds.clear();
      cancelFollowScrollRestore();
    }
    if ((changedKey === 'showAutoBlockToast' || changedKey === 'all') && !state.config.showAutoBlockToast) {
      clearSidebarAdNotice();
    }
    if (changedKey === 'hiddenSidebarItems' || changedKey === 'all') {
      applySidebarItemHiding();
    }
    if (
      changedKey === 'hiddenRightSidebarItems' ||
      changedKey === 'hideWhatsHappeningAds' ||
      changedKey === 'hideProfileVerifyUpsell' ||
      changedKey === 'all'
    ) {
      applyRightSidebarHiding();
      applyWhatsHappeningAdHiding();
      applyProfileVerifyUpsellHiding();
    }
    if (changedKey === 'expandProfileMediaTabs' || changedKey === 'all') {
      if (!state.config.expandProfileMediaTabs) {
        restoreAllProfileMediaTabs();
      }
    }
    if (
      changedKey === 'enableCopyBtn' ||
      changedKey === 'enableMediaDownloadBtn' ||
      changedKey === 'hiddenTweetButtons' ||
      changedKey === 'forceMaxMediaQuality' ||
      changedKey === 'all'
    ) {
      const likesFeed = document.getElementById('xenh-profile-likes-feed');
      const likesList = likesFeed && likesFeed.querySelector('.xenh-plikes-list');
      if (likesList) {
        unloadInlineLikesVideosIn(likesList);
        likesList.replaceChildren();
      }
    }
    if (changedKey === 'profileLikesAutoplayVideos' || changedKey === 'all') {
      if (!state.config.profileLikesAutoplayVideos) {
        pauseAllInlineLikesVideos({ keepManual: false });
      } else if (state.config.restoreProfileLikesTab) {
        scheduleInlineLikesPlaybackUpdate({ immediate: true });
      }
    }
    if (changedKey === 'restoreProfileLikesTab' || changedKey === 'all') {
      if (!state.config.restoreProfileLikesTab) {
        restoreAllProfileLikesTab();
      } else if (typeof ensureVideoVolumeSyncInstalled === 'function') {
        ensureVideoVolumeSyncInstalled();
      }
    }
    if (
      (changedKey === 'autoShowSensitiveContent' || changedKey === 'all') &&
      state.config.autoShowSensitiveContent
    ) {
      clickedSensitiveButtons = new WeakSet();
      negativeSensitiveBtnCache = new WeakMap();
    }
    if (
      (changedKey === 'syncAdBlocksAcrossAccounts' || changedKey === 'all') &&
      state.config.syncAdBlocksAcrossAccounts
    ) {
      maybeAutoSyncCurrentAccount();
    }
    if (changedKey === 'language' || changedKey === 'all') {
      if (typeof onUiLanguageChanged === 'function') onUiLanguageChanged();
    }
    if (
      changedKey === 'enableRateLimitAutoRetry' ||
      changedKey === 'retryFollowOnRateLimit' ||
      changedKey === 'retryBlockOnRateLimit' ||
      changedKey === 'all'
    ) {
      scheduleRateLimitTick();
    }
    if (
      (changedKey === 'hideFollowing' ||
        changedKey === 'enableFollowFilterBar' ||
        changedKey === 'language' ||
        changedKey === 'all') &&
      typeof document !== 'undefined' &&
      document.readyState !== 'loading' &&
      parseFollowRoute()
    ) {
      applyFollowListFilter();
    }
    scheduleScan({ full: true });
    if (options && options.remote) {
      requestPanelRender();
    } else {
      requestPanelRender({ immediate: true });
    }
  }

  // =========================================================================
  // 1b. Internationalization (i18n) with Auto-Detection & Live Switching
  // =========================================================================
  const LOCALE_NATIVE_NAMES = Object.freeze({
    'zh-CN': '简体中文',
    'zh-TW': '繁體中文',
    en: 'English',
    ja: '日本語',
    ko: '한국어',
    es: 'Español',
  });

  function normalizeLocaleTag(tag) {
    const raw = String(tag || '').trim().toLowerCase().replace(/_/g, '-');
    if (!raw) return '';
    if (raw === 'zh-tw' || raw === 'zh-hk' || raw === 'zh-mo' || raw.startsWith('zh-hant')) {
      return 'zh-TW';
    }
    if (raw === 'zh' || raw.startsWith('zh-')) return 'zh-CN';
    if (raw === 'ja' || raw.startsWith('ja-')) return 'ja';
    if (raw === 'ko' || raw.startsWith('ko-')) return 'ko';
    if (raw === 'es' || raw.startsWith('es-')) return 'es';
    if (raw === 'en' || raw.startsWith('en-')) return 'en';
    return '';
  }

  function detectUserLocale() {
    try {
      const docLang = document.documentElement && document.documentElement.getAttribute('lang');
      const fromDoc = normalizeLocaleTag(docLang);
      if (fromDoc) return fromDoc;
    } catch (_) {}
    try {
      if (typeof navigator !== 'undefined') {
        const list = Array.isArray(navigator.languages) ? navigator.languages : [];
        for (const lang of list) {
          const hit = normalizeLocaleTag(lang);
          if (hit) return hit;
        }
        const navHit = normalizeLocaleTag(navigator.language);
        if (navHit) return navHit;
      }
    } catch (_) {}
    return 'en';
  }

  let cachedActiveLocale = '';
  let lastObservedDocLang = '';

  function getActiveLocale() {
    const pref = stateInitialized && state.config ? state.config.language : 'auto';
    if (pref && pref !== 'auto' && Object.prototype.hasOwnProperty.call(LOCALE_NATIVE_NAMES, pref)) {
      cachedActiveLocale = pref;
      return pref;
    }
    const detected = detectUserLocale();
    cachedActiveLocale = detected;
    return detected;
  }

  const I18N_MESSAGES = Object.freeze({
    // Entry & Panel chrome
    nav_entry: {
      'zh-CN': '增强设置',
      'zh-TW': '增強設定',
      en: 'Enhancer',
      ja: '拡張設定',
      ko: '확장 설정',
      es: 'Mejoras',
    },
    nav_entry_open_aria: {
      'zh-CN': '打开 X 增强设置',
      'zh-TW': '開啟 X 增強設定',
      en: 'Open X Enhancer Settings',
      ja: 'X 拡張設定を開く',
      ko: 'X 확장 설정 열기',
      es: 'Abrir ajustes de X Enhancer',
    },
    panel_title: {
      'zh-CN': 'X 增强设置',
      'zh-TW': 'X 增強設定',
      en: 'X Enhancer Settings',
      ja: 'X 拡張設定',
      ko: 'X 확장 설정',
      es: 'Ajustes de X Enhancer',
    },
    close: {
      'zh-CN': '关闭',
      'zh-TW': '關閉',
      en: 'Close',
      ja: '閉じる',
      ko: '닫기',
      es: 'Cerrar',
    },
    confirm_default: {
      'zh-CN': '确认',
      'zh-TW': '確認',
      en: 'Confirm',
      ja: '確認',
      ko: '확인',
      es: 'Confirmar',
    },
    cancel_default: {
      'zh-CN': '取消',
      'zh-TW': '取消',
      en: 'Cancel',
      ja: 'キャンセル',
      ko: '취소',
      es: 'Cancelar',
    },
    confirm_title_default: {
      'zh-CN': '确认操作',
      'zh-TW': '確認操作',
      en: 'Confirm action',
      ja: '操作の確認',
      ko: '작업 확인',
      es: 'Confirmar acción',
    },
    // Tabs
    tab_tweets: {
      'zh-CN': '推文增强',
      'zh-TW': '貼文增強',
      en: 'Posts',
      ja: 'ポスト拡張',
      ko: '게시물 확장',
      es: 'Publicaciones',
    },
    tab_sidebar: {
      'zh-CN': '界面净化',
      'zh-TW': '介面淨化',
      en: 'Clean UI',
      ja: '画面整理',
      ko: '화면 정리',
      es: 'Interfaz limpia',
    },
    tab_profile: {
      'zh-CN': '个人主页',
      'zh-TW': '個人檔案',
      en: 'Profile',
      ja: 'プロフィール',
      ko: '프로필',
      es: 'Perfil',
    },
    tab_follows: {
      'zh-CN': '关注列表',
      'zh-TW': '跟隨清單',
      en: 'Follow Lists',
      ja: 'フォロー一覧',
      ko: '팔로우 목록',
      es: 'Listas de seguimiento',
    },
    tab_ads: {
      'zh-CN': '广告屏蔽',
      'zh-TW': '廣告封鎖',
      en: 'Ad Blocker',
      ja: '広告ブロック',
      ko: '광고 차단',
      es: 'Bloqueo de anuncios',
    },
    tab_ratelimit: {
      'zh-CN': '限频重试',
      'zh-TW': '限流重試',
      en: 'Rate-Limit Retry',
      ja: '制限リトライ',
      ko: '제한 재시도',
      es: 'Reintento de límite',
    },
    tab_general: {
      'zh-CN': '通用设置',
      'zh-TW': '一般設定',
      en: 'General',
      ja: '一般設定',
      ko: '일반 설정',
      es: 'General',
    },
    // Section titles
    sec_action_bar: {
      'zh-CN': '操作栏',
      'zh-TW': '操作列',
      en: 'Action Bar',
      ja: 'アクションバー',
      ko: '작업 표시줄',
      es: 'Barra de acciones',
    },
    sec_media_content: {
      'zh-CN': '媒体与内容',
      'zh-TW': '媒體與內容',
      en: 'Media & Content',
      ja: 'メディアとコンテンツ',
      ko: '미디어 및 콘텐츠',
      es: 'Medios y contenido',
    },
    sec_entry_display: {
      'zh-CN': '入口显示',
      'zh-TW': '入口顯示',
      en: 'Panel Entry',
      ja: 'メニュー表示',
      ko: '메뉴 표시',
      es: 'Acceso al panel',
    },
    sec_hide_tweet_btns: {
      'zh-CN': '隐藏推文按钮',
      'zh-TW': '隱藏貼文按鈕',
      en: 'Hide Post Buttons',
      ja: 'ポストボタンを非表示',
      ko: '게시물 버튼 숨기기',
      es: 'Ocultar botones de publicación',
    },
    sec_hide_left_nav: {
      'zh-CN': '隐藏左侧导航',
      'zh-TW': '隱藏左側導覽',
      en: 'Hide Left Navigation',
      ja: '左ナビゲーションを非表示',
      ko: '왼쪽 탐색 메뉴 숨기기',
      es: 'Ocultar navegación izquierda',
    },
    sec_profile_trend_ads: {
      'zh-CN': '主页与趋势推广',
      'zh-TW': '個人檔案與趨勢推廣',
      en: 'Profile & Trend Promotions',
      ja: 'プロフィール・トレンド広告',
      ko: '프로필 및 트렌드 프로모션',
      es: 'Promociones de perfil y tendencias',
    },
    sec_hide_right_sidebar: {
      'zh-CN': '隐藏右侧栏与悬浮入口',
      'zh-TW': '隱藏右側欄與懸浮入口',
      en: 'Hide Right Sidebar & Drawers',
      ja: '右サイドバーとドロワーを非表示',
      ko: '오른쪽 사이드바 및 서랍 숨기기',
      es: 'Ocultar barra derecha y paneles',
    },
    sec_profile_tabs: {
      'zh-CN': '主页标签',
      'zh-TW': '個人檔案分頁',
      en: 'Profile Tabs',
      ja: 'プロフィールタブ',
      ko: '프로필 탭',
      es: 'Pestañas del perfil',
    },
    sec_follow_pages: {
      'zh-CN': '关注与粉丝页',
      'zh-TW': '跟隨與跟隨者頁面',
      en: 'Following & Followers Pages',
      ja: 'フォロー・フォロワーページ',
      ko: '팔로잉 및 팔로워 페이지',
      es: 'Páginas de seguidos y seguidores',
    },
    sec_auto_block: {
      'zh-CN': '自动屏蔽',
      'zh-TW': '自動封鎖',
      en: 'Auto-Block',
      ja: '自動ブロック',
      ko: '자동 차단',
      es: 'Bloqueo automático',
    },
    sec_cross_account_sync: {
      'zh-CN': '跨账号同步',
      'zh-TW': '跨帳號同步',
      en: 'Multi-Account Sync',
      ja: '複数アカウント同期',
      ko: '다중 계정 동기화',
      es: 'Sincronización multicuenta',
    },
    sec_shared_pool: {
      'zh-CN': '共享屏蔽库',
      'zh-TW': '共享封鎖庫',
      en: 'Shared Ad Blocklist',
      ja: '共有ブロックリスト',
      ko: '공유 차단 목록',
      es: 'Lista compartida de bloqueo',
    },
    sec_block_history: {
      'zh-CN': '屏蔽记录',
      'zh-TW': '封鎖紀錄',
      en: 'Block History',
      ja: 'ブロック履歴',
      ko: '차단 기록',
      es: 'Historial de bloqueos',
    },
    sec_auto_retry: {
      'zh-CN': '自动重试',
      'zh-TW': '自動重試',
      en: 'Auto-Retry',
      ja: '自動リトライ',
      ko: '자동 재시도',
      es: 'Reintento automático',
    },
    sec_cooldown_status: {
      'zh-CN': '冷却状态',
      'zh-TW': '冷卻狀態',
      en: 'Cooldown Status',
      ja: 'クールダウン状態',
      ko: '쿨다운 상태',
      es: 'Estado de enfriamiento',
    },
    sec_retry_queue: {
      'zh-CN': '待重试队列',
      'zh-TW': '待重試佇列',
      en: 'Retry Queue',
      ja: 'リトライ待機キュー',
      ko: '재시도 대기열',
      es: 'Cola de reintentos',
    },
    sec_retry_history: {
      'zh-CN': '重试记录',
      'zh-TW': '重試紀錄',
      en: 'Retry History',
      ja: 'リトライ履歴',
      ko: '재시도 기록',
      es: 'Historial de reintentos',
    },
    sec_settings_mgmt: {
      'zh-CN': '设置管理',
      'zh-TW': '設定管理',
      en: 'Settings Management',
      ja: '設定管理',
      ko: '설정 관리',
      es: 'Gestión de ajustes',
    },
    // Setting titles, descriptions, badges
    badge_auto_action: {
      'zh-CN': '自动操作',
      'zh-TW': '自動操作',
      en: 'Auto',
      ja: '自動操作',
      ko: '자동 작업',
      es: 'Automático',
    },
    badge_batch_action: {
      'zh-CN': '批量操作',
      'zh-TW': '批次操作',
      en: 'Batch',
      ja: '一括操作',
      ko: '일괄 작업',
      es: 'Por lotes',
    },
    badge_account_isolated: {
      'zh-CN': '账号隔离',
      'zh-TW': '帳號隔離',
      en: 'Per-Account',
      ja: 'アカウント分離',
      ko: '계정별 격리',
      es: 'Por cuenta',
    },
    set_enableCopyBtn_t: {
      'zh-CN': '复制推文链接',
      'zh-TW': '複製貼文連結',
      en: 'Copy post link button',
      ja: 'ポストリンクコピーボタン',
      ko: '게시물 링크 복사 버튼',
      es: 'Botón para copiar enlace',
    },
    set_enableCopyBtn_d: {
      'zh-CN': '在操作栏右侧添加复制按钮，快速获取干净链接。',
      'zh-TW': '在操作列右側新增複製按鈕，快速取得乾淨連結。',
      en: 'Adds a copy button on the right of the action bar for a clean URL.',
      ja: 'アクションバー右端にリンクコピーボタンを追加し、クリーンなURLを取得します。',
      ko: '작업 표시줄 오른쪽에 복사 버튼을 추가해 깔끔한 링크를 빠르게 복사합니다.',
      es: 'Añade un botón de copia a la derecha de la barra de acciones para obtener enlaces limpios.',
    },
    set_enableMediaDownloadBtn_t: {
      'zh-CN': '下载图片与视频',
      'zh-TW': '下載圖片與影片',
      en: 'Download images & videos',
      ja: '画像・動画のダウンロード',
      ko: '이미지 및 동영상 다운로드',
      es: 'Descargar imágenes y videos',
    },
    set_enableMediaDownloadBtn_d: {
      'zh-CN': '为含媒体推文添加下载按钮，始终保存原图或最高画质视频。',
      'zh-TW': '為含媒體貼文新增下載按鈕，始終儲存原圖或最高畫質影片。',
      en: 'Adds a download button on media posts, saving original images or highest-quality videos.',
      ja: 'メディア付きポストにダウンロードボタンを追加し、原寸画像や最高画質動画を保存します。',
      ko: '미디어 게시물에 다운로드 버튼을 추가해 원본 이미지나 최고 화질 동영상을 저장합니다.',
      es: 'Añade un botón de descarga en publicaciones con medios en calidad original o máxima.',
    },
    set_enableQuickBlockBtn_t: {
      'zh-CN': '快捷屏蔽作者',
      'zh-TW': '快捷封鎖作者',
      en: 'Quick-block author button',
      ja: 'クイックブロックボタン',
      ko: '빠른 작성자 차단 버튼',
      es: 'Botón de bloqueo rápido',
    },
    set_enableQuickBlockBtn_d: {
      'zh-CN': '在推文右上角添加屏蔽按钮，点击立即屏蔽，支持随时撤销。',
      'zh-TW': '在貼文右上角新增封鎖按鈕，點擊立即封鎖，支援隨時復原。',
      en: 'Adds a one-click block button in the top-right corner of posts with undo support.',
      ja: 'ポスト右上にワンクリックのブロックボタンを追加します（取り消し可能）。',
      ko: '게시물 오른쪽 상단에 즉시 차단 버튼을 추가합니다(언제든 실행 취소 가능).',
      es: 'Añade un botón de bloqueo en un clic en la esquina superior derecha con opción de deshacer.',
    },
    set_hideBlockedTweetsInDom_t: {
      'zh-CN': '屏蔽后隐藏推文',
      'zh-TW': '封鎖後隱藏貼文',
      en: 'Hide posts after blocking',
      ja: 'ブロック後にポストを非表示',
      ko: '차단 후 게시물 숨기기',
      es: 'Ocultar publicaciones al bloquear',
    },
    set_hideBlockedTweetsInDom_d: {
      'zh-CN': '屏蔽账号后，立即从当前时间线隐藏其推文。',
      'zh-TW': '封鎖帳號後，立即從目前時間軸隱藏其貼文。',
      en: 'Immediately hides posts from blocked accounts in the current timeline.',
      ja: 'アカウントをブロックすると、現在のタイムラインからそのポストを即座に非表示にします。',
      ko: '계정을 차단하면 현재 타임라인에서 해당 게시물을 즉시 숨깁니다.',
      es: 'Oculta al instante las publicaciones de cuentas bloqueadas en el timeline actual.',
    },
    set_forceMaxMediaQuality_t: {
      'zh-CN': '高画质媒体',
      'zh-TW': '高畫質媒體',
      en: 'High-quality media',
      ja: '高画質メディア',
      ko: '고화질 미디어',
      es: 'Medios en alta calidad',
    },
    set_forceMaxMediaQuality_d: {
      'zh-CN': '时间线加载高清大图，预览与详情页加载原图，视频优先最高画质起播（会增加流量与解码开销）。',
      'zh-TW': '時間軸載入高清大圖，預覽與詳情頁載入原圖，影片優先最高畫質起播（會增加流量與解碼開銷）。',
      en: 'Loads large images in feeds, original images in lightbox/detail views, and prefers highest video quality (uses more bandwidth).',
      ja: 'タイムラインでは高解像度画像、拡大・詳細では原寸画像を読み込み、動画は最高画質を優先します（通信量が増加します）。',
      ko: '타임라인에서 고해상도 이미지, 확대/상세 보기에서 원본 이미지를 불러오며 동영상은 최고 화질을 우선합니다.',
      es: 'Carga imágenes grandes en el feed, originales en vista previa/detalle y prioriza la máxima calidad de video.',
    },
    set_autoShowSensitiveContent_t: {
      'zh-CN': '自动展开敏感内容',
      'zh-TW': '自動展開敏感內容',
      en: 'Auto-show sensitive content',
      ja: 'センシティブ内容を自動表示',
      ko: '민감한 콘텐츠 자동 표시',
      es: 'Mostrar contenido sensible automáticamente',
    },
    set_autoShowSensitiveContent_d: {
      'zh-CN': '自动展开敏感内容遮罩与折叠回复，并隐藏角落的遮挡按钮。',
      'zh-TW': '自動展開敏感內容遮罩與摺疊回覆，並隱藏角落的遮擋按鈕。',
      en: 'Automatically reveals sensitive media warnings and collapsed replies, hiding corner "Hide" pills.',
      ja: 'センシティブ警告や折りたたまれた返信を自動で展開し、角の「非表示」ボタンを隠します。',
      ko: '민감한 콘텐츠 경고와 접힌 답글을 자동으로 펼치고 모서리의 숨기기 버튼을 감춥니다.',
      es: 'Muestra automáticamente avisos de contenido sensible y respuestas ocultas, quitando el botón "Ocultar".',
    },
    set_hideProfileVerifyUpsell_t: {
      'zh-CN': '屏蔽主页「你尚未通过认证」横幅',
      'zh-TW': '封鎖個人檔案「你尚未通過認證」橫幅',
      en: 'Hide profile verification upsell banner',
      ja: 'プロフィールの認証促進バナーを非表示',
      ko: '프로필 인증 업그레이드 배너 숨기기',
      es: 'Ocultar banner de verificación en el perfil',
    },
    set_hideProfileVerifyUpsell_d: {
      'zh-CN': '隐藏个人主页顶部的「你尚未通过认证 / 立即升级你的个人资料」认证推广卡片。',
      'zh-TW': '隱藏個人檔案頂部的「你尚未通過認證 / 立即升級你的個人資料」認證推廣卡片。',
      en: 'Hides the "You aren\'t verified yet / Upgrade your profile" upsell card on profiles.',
      ja: 'プロフィール上部の「まだ認証されていません」などのPremium促進カードを非表示にします。',
      ko: '프로필 상단의 "아직 인증되지 않았습니다" 프로모션 카드를 숨깁니다.',
      es: 'Oculta la tarjeta promocional de "Aún no estás verificado" en la parte superior del perfil.',
    },
    set_hideWhatsHappeningAds_t: {
      'zh-CN': '隐藏趋势中的推广',
      'zh-TW': '隱藏趨勢中的推廣',
      en: 'Hide promoted trends',
      ja: 'トレンド内のプロモーションを非表示',
      ko: '트렌드 내 프로모션 숨기기',
      es: 'Ocultar tendencias promocionadas',
    },
    set_hideWhatsHappeningAds_d: {
      'zh-CN': '过滤右侧「有什么新鲜事」中的推广词条，保留正常趋势。',
      'zh-TW': '過濾右側「最新動態」中的推廣詞條，保留正常趨勢。',
      en: 'Filters promoted entries inside "What\'s happening" while keeping regular trends.',
      ja: '右側の「いまどうしてる」内のプロモーション項目を除外し、通常のトレンドを残します。',
      ko: '오른쪽 "무슨 일이 일어나고 있나요"의 프로모션 항목만 숨기고 일반 트렌드는 유지합니다.',
      es: 'Filtra los elementos promocionados en "Qué está pasando" conservando las tendencias normales.',
    },
    set_expandProfileMediaTabs_t: {
      'zh-CN': '展开媒体子标签',
      'zh-TW': '展開媒體子分頁',
      en: 'Flatten profile media sub-tabs',
      ja: 'メディアサブタブを展開表示',
      ko: '미디어 하위 탭 펼쳐 보기',
      es: 'Expandir subpestañas de medios',
    },
    set_expandProfileMediaTabs_d: {
      'zh-CN': '将视频、照片与直播直接展示为一级标签，并自动隐藏空分类。',
      'zh-TW': '將影片、相片與直播直接顯示為一級分頁，並自動隱藏空分類。',
      en: 'Shows Videos, Photos, and Live as top-level profile tabs and hides empty ones automatically.',
      ja: '動画・写真・ライブをプロフィールの一級タブとして直接表示し、空のカテゴリを自動で隠します。',
      ko: '동영상, 사진, 실시간을 프로필 상위 탭으로 바로 표시하고 빈 분류는 자동으로 숨깁니다.',
      es: 'Muestra Videos, Fotos y En directo como pestañas principales y oculta las categorías vacías.',
    },
    set_restoreProfileLikesTab_t: {
      'zh-CN': '恢复喜欢标签',
      'zh-TW': '恢復喜歡分頁',
      en: 'Restore Likes tab on own profile',
      ja: '自分のプロフィールに「いいね」タブを復元',
      ko: '내 프로필에 마음에 들어요 탭 복원',
      es: 'Restaurar pestaña Me gusta en tu perfil',
    },
    set_restoreProfileLikesTab_d: {
      'zh-CN': '在个人主页的「转帖」右侧显示「喜欢」，直接原地浏览点赞内容。',
      'zh-TW': '在個人檔案的「轉發」右側顯示「喜歡」，直接原地瀏覽按讚內容。',
      en: 'Restores the "Likes" tab next to "Reposts" on your own profile to browse liked posts inline.',
      ja: '自分のプロフィールの「リポスト」右隣に「いいね」タブを復元し、その場で閲覧できます。',
      ko: '내 프로필의 "재게시" 오른쪽에 "마음에 들어요" 탭을 복원해 바로 탐색할 수 있습니다.',
      es: 'Muestra la pestaña "Me gusta" junto a "Reposts" en tu perfil para navegar directamente.',
    },
    set_profileLikesAutoplayVideos_t: {
      'zh-CN': '喜欢页视频自动播放',
      'zh-TW': '喜歡頁影片自動播放',
      en: 'Autoplay videos in Likes tab',
      ja: 'いいねタブで動画を自動再生',
      ko: '마음에 들어요 탭 동영상 자동 재생',
      es: 'Reproducción automática en Me gusta',
    },
    set_profileLikesAutoplayVideos_d: {
      'zh-CN': '浏览「喜欢」时自动播放当前视频，滑出画面后暂停并释放资源，减少内存与流量占用。',
      'zh-TW': '瀏覽「喜歡」時自動播放目前影片，滑出畫面後暫停並釋放資源，減少記憶體與流量佔用。',
      en: 'Autoplays visible videos in the inline Likes tab and pauses/unloads offscreen videos to save RAM & data.',
      ja: '「いいね」閲覧中に表示中の動画を自動再生し、画面外に出ると停止・解放してメモリと通信量を節約します。',
      ko: '마음에 들어요 탐색 시 현재 동영상을 자동 재생하고 화면 밖으로 나가면 일시정지 및 해제합니다.',
      es: 'Reproduce automáticamente los videos visibles en Me gusta y los pausa/descarga al salir de pantalla.',
    },
    set_enableFullListFix_t: {
      'zh-CN': '修复列表截断',
      'zh-TW': '修復清單截斷',
      en: 'Unlock full follow lists',
      ja: 'リストの途中終了を修復',
      ko: '목록 잘림 수정',
      es: 'Desbloquear listas completas',
    },
    set_enableFullListFix_d: {
      'zh-CN': '解除关注与粉丝列表的翻页限制，修改后刷新页面生效。',
      'zh-TW': '解除跟隨與跟隨者清單的翻頁限制，修改後重新整理頁面生效。',
      en: 'Removes artificial pagination cutoff on Following/Followers lists (refresh to apply).',
      ja: 'フォロー/フォロワー一覧のページ送り制限を解除します（ページ再読み込み後に反映）。',
      ko: '팔로잉/팔로워 목록의 페이지 제한을 해제합니다(새로고침 후 적용).',
      es: 'Elimina el límite artificial de paginación en listas de seguidos y seguidores (recarga para aplicar).',
    },
    set_enableFollowFilterBar_t: {
      'zh-CN': '显示筛选与搜索栏',
      'zh-TW': '顯示篩選與搜尋列',
      en: 'Show filter & search bar',
      ja: 'フィルター・検索バーを表示',
      ko: '필터 및 검색창 표시',
      es: 'Mostrar barra de filtro y búsqueda',
    },
    set_enableFollowFilterBar_d: {
      'zh-CN': '在列表顶部提供未关注筛选、搜索框与加载状态。',
      'zh-TW': '在清單頂部提供未跟隨篩選、搜尋框與載入狀態。',
      en: 'Adds an unfollowed-only switch, instant search box, and load-all status bar on top of follow lists.',
      ja: '一覧上部に未フォロー絞り込み、検索ボックス、読み込み状態バーを表示します。',
      ko: '목록 상단에 미팔로우 필터, 검색창 및 로드 상태 표시줄을 제공합니다.',
      es: 'Añade filtro de no seguidos, buscador y estado de carga sobre las listas de seguimiento.',
    },
    set_hideFollowing_t: {
      'zh-CN': '仅看未关注',
      'zh-TW': '僅看未跟隨',
      en: 'Unfollowed only',
      ja: '未フォローのみ表示',
      ko: '미팔로우만 보기',
      es: 'Solo no seguidos',
    },
    set_hideFollowing_d: {
      'zh-CN': '隐藏已关注、待批准及本人账号，与列表顶部开关同步。',
      'zh-TW': '隱藏已跟隨、待核准及本人帳號，與清單頂部開關同步。',
      en: 'Hides followed, pending, and your own account; synced with the top list toggle.',
      ja: 'フォロー済み・承認待ち・自分のアカウントを非表示にします（上部スイッチと同期）。',
      ko: '팔로우 중, 요청됨 및 본인 계정을 숨기며 목록 상단 스위치와 동기화됩니다.',
      es: 'Oculta cuentas seguidas, pendientes y la tuya; sincronizado con el interruptor superior.',
    },
    set_autoBlockUnfollowedAds_t: {
      'zh-CN': '自动屏蔽未关注广告',
      'zh-TW': '自動封鎖未跟隨廣告',
      en: 'Auto-block unfollowed ads',
      ja: '未フォローの広告アカウントを自動ブロック',
      ko: '미팔로우 광고 계정 자동 차단',
      es: 'Bloquear anuncios no seguidos automáticamente',
    },
    set_autoBlockUnfollowedAds_d: {
      'zh-CN': '检测到未关注的推广账号时自动排队屏蔽，不会影响已关注账号。',
      'zh-TW': '偵測到未跟隨的推廣帳號時自動排隊封鎖，不會影響已跟隨帳號。',
      en: 'Queues promoted accounts you do not follow for automatic blocking; followed accounts are never touched.',
      ja: '未フォローのプロモーションアカウントを検出すると自動でブロックキューに追加します。',
      ko: '팔로우하지 않은 프로모션 계정을 감지하면 자동으로 차단 대기열에 추가합니다.',
      es: 'Bloquea en cola automáticamente las cuentas promocionadas que no sigues.',
    },
    set_showAutoBlockToast_t: {
      'zh-CN': '屏蔽结果提示',
      'zh-TW': '封鎖結果提示',
      en: 'Show auto-block notice',
      ja: '自動ブロック通知を表示',
      ko: '자동 차단 알림 표시',
      es: 'Mostrar aviso de bloqueo automático',
    },
    set_showAutoBlockToast_d: {
      'zh-CN': '仅在右侧栏底部显示最新屏蔽的广告账号与撤销入口（绝不弹出底部蓝色气泡），关闭后完全静默执行。',
      'zh-TW': '僅在右側欄底部顯示最新封鎖的廣告帳號與復原入口（絕不彈出底部藍色氣泡），關閉後完全靜默執行。',
      en: 'Displays the latest auto-blocked ad and an Undo button under the right sidebar footer; silent when disabled.',
      ja: '右サイドバー下部に最新の自動ブロック結果と取り消しボタンのみ表示します。オフにすると完全に静かに動作します。',
      ko: '오른쪽 사이드바 하단에만 최근 자동 차단 계정과 실행 취소 버튼을 표시합니다. 끄면 조용히 실행됩니다.',
      es: 'Muestra el último anuncio bloqueado y el botón Deshacer bajo el pie de la barra derecha.',
    },
    set_syncAdBlocksAcrossAccounts_t: {
      'zh-CN': '切换账号时自动同步',
      'zh-TW': '切換帳號時自動同步',
      en: 'Auto-sync on account switch',
      ja: 'アカウント切替時に自動同期',
      ko: '계정 전환 시 자동 동기화',
      es: 'Sincronizar al cambiar de cuenta',
    },
    set_syncAdBlocksAcrossAccounts_d: {
      'zh-CN': '切换账号时自动同步共享屏蔽库。批量操作存在一定风控风险，也可在下方手动同步。',
      'zh-TW': '切換帳號時自動同步共享封鎖庫。批次操作存在一定風控風險，也可在下方手動同步。',
      en: 'Automatically syncs the shared ad blocklist when switching accounts. Batch writes carry rate-limit risk; manual sync is also available below.',
      ja: 'アカウント切替時に共有ブロックリストを自動同期します。一括操作には制限リスクがあるため手動同期も選べます。',
      ko: '계정 전환 시 공유 차단 목록을 자동 동기화합니다. 일괄 작업에는 제한 위험이 있으며 아래에서 수동 동기화도 가능합니다.',
      es: 'Sincroniza automáticamente la lista compartida al cambiar de cuenta. También puedes sincronizar manualmente abajo.',
    },
    set_syncSkipFollowing_t: {
      'zh-CN': '同步时跳过已关注',
      'zh-TW': '同步時略過已跟隨',
      en: 'Skip followed accounts during sync',
      ja: '同期時にフォロー中をスキップ',
      ko: '동기화 시 팔로우 중인 계정 건너뛰기',
      es: 'Omitir cuentas seguidas al sincronizar',
    },
    set_syncSkipFollowing_d: {
      'zh-CN': '同步前校验关注关系，避免误屏蔽已关注账号；无法确认时自动暂停。',
      'zh-TW': '同步前校驗跟隨關係，避免誤封鎖已跟隨帳號；無法確認時自動暫停。',
      en: 'Verifies follow relationships before syncing so followed accounts are never blocked; pauses automatically if verification fails.',
      ja: '同期前にフォロー関係を確認し、フォロー中のアカウントの誤ブロックを防ぎます。確認できない場合は自動で一時停止します。',
      ko: '동기화 전에 팔로우 관계를 확인해 팔로우 중인 계정의 오차단을 방지하며 확인 실패 시 자동 일시정지합니다.',
      es: 'Verifica tus seguidos antes de sincronizar para no bloquear cuentas seguidas; se pausa si falla la comprobación.',
    },
    set_enableRateLimitAutoRetry_t: {
      'zh-CN': '限频后自动重试',
      'zh-TW': '限流後自動重試',
      en: 'Auto-retry after rate limit',
      ja: 'レート制限後に自動リトライ',
      ko: '속도 제한 후 자동 재시도',
      es: 'Reintentar tras límite de frecuencia',
    },
    set_enableRateLimitAutoRetry_d: {
      'zh-CN': '触发频率限制时自动记录失败操作，冷却结束后仅在原账号下低速重试。',
      'zh-TW': '觸發頻率限制時自動記錄失敗操作，冷卻結束後僅在原帳號下低速重試。',
      en: 'Queues rate-limited actions and gently retries them strictly under the original account after cooldown.',
      ja: 'レート制限を受けた操作を記録し、クールダウン後に元のアカウントのみで低速リトライします。',
      ko: '속도 제한에 걸린 작업을 기록한 뒤 쿨다운 종료 후 원래 계정에서만 천천히 재시도합니다.',
      es: 'Guarda las acciones limitadas y las reintenta despacio solo en la cuenta original tras el enfriamiento.',
    },
    set_retryFollowOnRateLimit_t: {
      'zh-CN': '关注与取消关注',
      'zh-TW': '跟隨與取消跟隨',
      en: 'Follow & Unfollow',
      ja: 'フォロー / フォロー解除',
      ko: '팔로우 및 언팔로우',
      es: 'Seguir y dejar de seguir',
    },
    set_retryFollowOnRateLimit_d: {
      'zh-CN': '关注或取消关注受限时自动排队，等待冷却结束后重试。',
      'zh-TW': '跟隨或取消跟隨受限時自動排隊，等待冷卻結束後重試。',
      en: 'Queues rate-limited follow/unfollow actions and retries after cooldown.',
      ja: 'フォロー・解除が制限されたときに自動でキューに入れ、解除後に再実行します。',
      ko: '팔로우/언팔로우가 제한되면 대기열에 추가하고 쿨다운 후 재시도합니다.',
      es: 'Encola acciones de seguir/dejar de seguir limitadas y las reintenta al terminar el enfriamiento.',
    },
    set_retryBlockOnRateLimit_t: {
      'zh-CN': '屏蔽与取消屏蔽',
      'zh-TW': '封鎖與取消封鎖',
      en: 'Block & Unblock',
      ja: 'ブロック / ブロック解除',
      ko: '차단 및 차단 해제',
      es: 'Bloquear y desbloquear',
    },
    set_retryBlockOnRateLimit_d: {
      'zh-CN': '屏蔽或取消屏蔽受限时自动排队，等待冷却结束后重试。',
      'zh-TW': '封鎖或取消封鎖受限時自動排隊，等待冷卻結束後重試。',
      en: 'Queues rate-limited block/unblock actions and retries after cooldown.',
      ja: 'ブロック・解除が制限されたときに自動でキューに入れ、解除後に再実行します。',
      ko: '차단/차단 해제가 제한되면 대기열에 추가하고 쿨다운 후 재시도합니다.',
      es: 'Encola acciones de bloqueo/desbloqueo limitadas y las reintenta al terminar el enfriamiento.',
    },
    set_autoResumeFollowListAfterCd_t: {
      'zh-CN': '关注列表自动续载',
      'zh-TW': '跟隨清單自動續載',
      en: 'Auto-resume follow list loading',
      ja: 'フォロー一覧の自動再開',
      ko: '팔로우 목록 자동 이어받기',
      es: 'Reanudar carga de lista de seguimiento',
    },
    set_autoResumeFollowListAfterCd_d: {
      'zh-CN': '加载完整关注列表受限时，停留当前页面将在冷却后自动继续。',
      'zh-TW': '載入完整跟隨清單受限時，停留目前頁面將在冷卻後自動繼續。',
      en: 'Automatically resumes loading remaining follow-list pages after a 429 cooldown while staying on the page.',
      ja: 'フォロー一覧の全件読み込みが制限された場合、ページに留まればクールダウン後に自動再開します。',
      ko: '전체 팔로우 목록을 불러오다 제한에 걸리면 페이지에 머무는 동안 쿨다운 후 자동으로 이어서 불러옵니다.',
      es: 'Continúa cargando la lista de seguimiento tras el enfriamiento 429 si permaneces en la página.',
    },
    // Sidebar / right sidebar / tweet button fallback labels
    side_home: { 'zh-CN': '主页', 'zh-TW': '首頁', en: 'Home', ja: 'ホーム', ko: '홈', es: 'Inicio' },
    side_explore: { 'zh-CN': '探索', 'zh-TW': '探索', en: 'Explore', ja: '話題を検索', ko: '탐색하기', es: 'Explorar' },
    side_notifications: { 'zh-CN': '通知', 'zh-TW': '通知', en: 'Notifications', ja: '通知', ko: '알림', es: 'Notificaciones' },
    side_connect_follow: { 'zh-CN': '关注', 'zh-TW': '跟隨', en: 'Connect', ja: 'フォロー', ko: '팔로우', es: 'Conectar' },
    side_messages: { 'zh-CN': '私信', 'zh-TW': '訊息', en: 'Messages', ja: 'メッセージ', ko: '쪽지', es: 'Mensajes' },
    side_calls: { 'zh-CN': '呼叫', 'zh-TW': '通話', en: 'Calls', ja: '通話', ko: '통화', es: 'Llamadas' },
    side_grok: { 'zh-CN': 'Grok', 'zh-TW': 'Grok', en: 'Grok', ja: 'Grok', ko: 'Grok', es: 'Grok' },
    side_bookmarks: { 'zh-CN': '书签', 'zh-TW': '書籤', en: 'Bookmarks', ja: 'ブックマーク', ko: '북마크', es: 'Guardados' },
    side_history: { 'zh-CN': '历史', 'zh-TW': '歷史紀錄', en: 'History', ja: '履歴', ko: '기록', es: 'Historial' },
    side_articles: { 'zh-CN': '文章', 'zh-TW': '文章', en: 'Articles', ja: '記事', ko: '아티클', es: 'Artículos' },
    side_lists: { 'zh-CN': '列表', 'zh-TW': '清單', en: 'Lists', ja: 'リスト', ko: '리스트', es: 'Listas' },
    side_communities: { 'zh-CN': '社群', 'zh-TW': '社群', en: 'Communities', ja: 'コミュニティ', ko: '커뮤니티', es: 'Comunidades' },
    side_premium: { 'zh-CN': 'Premium', 'zh-TW': 'Premium', en: 'Premium', ja: 'プレミアム', ko: 'Premium', es: 'Premium' },
    side_follow_requests: { 'zh-CN': '关注请求', 'zh-TW': '跟隨要求', en: 'Follow Requests', ja: 'フォローリクエスト', ko: '팔로우 요청', es: 'Solicitudes' },
    side_verified_orgs: { 'zh-CN': '已认证组织', 'zh-TW': '已認證組織', en: 'Verified Orgs', ja: '認証済み組織', ko: '인증된 조직', es: 'Organizaciones' },
    side_jobs: { 'zh-CN': '工作机会', 'zh-TW': '工作機會', en: 'Jobs', ja: '求人', ko: '채용', es: 'Empleos' },
    side_creator_studio: { 'zh-CN': '创作者工作室', 'zh-TW': '創作者工作室', en: 'Creator Studio', ja: 'クリエイタースタジオ', ko: '크리에이터 스튜디오', es: 'Estudio de creadores' },
    side_profile: { 'zh-CN': '个人资料', 'zh-TW': '個人資料', en: 'Profile', ja: 'プロフィール', ko: '프로필', es: 'Perfil' },
    side_more: { 'zh-CN': '更多', 'zh-TW': '更多', en: 'More', ja: 'もっと見る', ko: '더 보기', es: 'Más opciones' },
    rside_premium_upsell: { 'zh-CN': '订阅 Premium', 'zh-TW': '訂閱 Premium', en: 'Subscribe to Premium', ja: 'Premium 登録', ko: 'Premium 구독', es: 'Suscribirse a Premium' },
    rside_live_on_x: { 'zh-CN': 'X 上的直播', 'zh-TW': 'X 直播', en: 'Live on X', ja: 'X でライブ放送', ko: 'X 생방송', es: 'En directo en X' },
    rside_whats_happening: { 'zh-CN': '有什么新鲜事', 'zh-TW': '最新動態', en: "What's happening", ja: 'いまどうしてる', ko: '무슨 일이 일어나고 있나요', es: 'Qué está pasando' },
    rside_who_to_follow: { 'zh-CN': '推荐关注', 'zh-TW': '推薦跟隨', en: 'Who to follow', ja: 'おすすめユーザー', ko: '팔로우 추천', es: 'A quién seguir' },
    rside_todays_news: { 'zh-CN': '今日新闻', 'zh-TW': '今日新聞', en: "Today's News", ja: '今日のニュース', ko: '오늘의 뉴스', es: 'Noticias de hoy' },
    rside_relevant_people: { 'zh-CN': '相关用户', 'zh-TW': '相關使用者', en: 'Relevant people', ja: '関連性の高いアカウント', ko: '관련 있는 사용자', es: 'Personas relevantes' },
    rside_grok_upsell: { 'zh-CN': 'Grok 推广', 'zh-TW': 'Grok 推廣', en: 'Grok Upsell', ja: 'Grok プロモーション', ko: 'Grok 프로모션', es: 'Promoción de Grok' },
    rside_grok_drawer: { 'zh-CN': '右下角 Grok', 'zh-TW': '右下角 Grok', en: 'Grok Floating Drawer', ja: '右下の Grok', ko: '오른쪽 하단 Grok', es: 'Panel flotante de Grok' },
    rside_chat_drawer: { 'zh-CN': '右下角私信', 'zh-TW': '右下角訊息', en: 'Messages Floating Drawer', ja: '右下のメッセージ', ko: '오른쪽 하단 쪽지', es: 'Panel flotante de mensajes' },
    tbtn_grok_explain: { 'zh-CN': 'Grok 解释', 'zh-TW': 'Grok 解釋', en: 'Grok Explain', ja: 'Grok で説明', ko: 'Grok 설명', es: 'Explicar con Grok' },
    tbtn_reply: { 'zh-CN': '回复', 'zh-TW': '回覆', en: 'Reply', ja: '返信', ko: '답글', es: 'Responder' },
    tbtn_retweet: { 'zh-CN': '转帖', 'zh-TW': '轉發', en: 'Repost', ja: 'リポスト', ko: '재게시', es: 'Repostear' },
    tbtn_like: { 'zh-CN': '喜欢', 'zh-TW': '喜歡', en: 'Like', ja: 'いいね', ko: '마음에 들어요', es: 'Me gusta' },
    tbtn_views: { 'zh-CN': '浏览量', 'zh-TW': '瀏覽次數', en: 'Views', ja: '表示回数', ko: '조회수', es: 'Vistas' },
    tbtn_bookmark: { 'zh-CN': '书签', 'zh-TW': '書籤', en: 'Bookmark', ja: 'ブックマーク', ko: '북마크', es: 'Guardar' },
    tbtn_share: { 'zh-CN': '分享', 'zh-TW': '分享', en: 'Share', ja: '共有', ko: '공유', es: 'Compartir' },
    rlcat_follow: { 'zh-CN': '关注与取消关注', 'zh-TW': '跟隨與取消跟隨', en: 'Follow / Unfollow', ja: 'フォロー / 解除', ko: '팔로우 / 언팔로우', es: 'Seguir / Dejar de seguir' },
    rlcat_block: { 'zh-CN': '屏蔽与取消屏蔽', 'zh-TW': '封鎖與取消封鎖', en: 'Block / Unblock', ja: 'ブロック / 解除', ko: '차단 / 차단 해제', es: 'Bloquear / Desbloquear' },
    rlcat_follow_list: { 'zh-CN': '关注列表加载', 'zh-TW': '跟隨清單載入', en: 'Follow List Loading', ja: 'フォロー一覧読み込み', ko: '팔로우 목록 로드', es: 'Carga de lista de seguimiento' },
    rlcat_media_probe: { 'zh-CN': '主页媒体检测', 'zh-TW': '個人檔案媒體偵測', en: 'Profile Media Probe', ja: 'メディアタブ検出', ko: '프로필 미디어 감지', es: 'Detección de medios del perfil' },
    // General settings & Language selector
    lang_title: { 'zh-CN': '界面语言', 'zh-TW': '介面語言', en: 'Language', ja: '表示言語', ko: '표시 언어', es: 'Idioma' },
    lang_desc: {
      'zh-CN': '默认自动跟随 X 界面语言或浏览器语言，也可手动固定。',
      'zh-TW': '預設自動跟隨 X 介面語言或瀏覽器語言，也可手動固定。',
      en: 'Follows X display language or browser language automatically, or pick one manually.',
      ja: 'デフォルトで X の表示言語やブラウザ言語に自動追従します。手動で固定することもできます。',
      ko: '기본적으로 X 표시 언어나 브라우저 언어를 자동 감지하며 수동으로 고정할 수도 있습니다.',
      es: 'Sigue automáticamente el idioma de X o del navegador, o elige uno manualmente.',
    },
    lang_auto_opt: {
      'zh-CN': '自动检测（当前：{detected}）',
      'zh-TW': '自動偵測（目前：{detected}）',
      en: 'Auto ({detected})',
      ja: '自動検出（現在: {detected}）',
      ko: '자동 감지 (현재: {detected})',
      es: 'Automático ({detected})',
    },
    gen_open_way_t: { 'zh-CN': '打开方式', 'zh-TW': '開啟方式', en: 'How to Open', ja: '開き方', ko: '열기 방법', es: 'Cómo abrir' },
    gen_open_way_d: {
      'zh-CN': '点击左侧栏「增强设置」或浏览器扩展菜单打开此面板。',
      'zh-TW': '點擊左側欄「增強設定」或瀏覽器擴充功能選單開啟此面板。',
      en: 'Click "Enhancer" in the left sidebar or use the userscript manager menu.',
      ja: '左サイドバーの「拡張設定」またはユーザースクリプトのメニューから開けます。',
      ko: '왼쪽 사이드바의 "확장 설정" 또는 유저스크립트 메뉴에서 열 수 있습니다.',
      es: 'Haz clic en "Mejoras" en la barra lateral o desde el menú del gestor de scripts.',
    },
    gen_export_t: { 'zh-CN': '导出配置', 'zh-TW': '匯出設定', en: 'Export Config', ja: '設定をエクスポート', ko: '설정 내보내기', es: 'Exportar configuración' },
    gen_export_d: {
      'zh-CN': '将当前设置复制为 JSON，便于在其他浏览器恢复。',
      'zh-TW': '將目前設定複製為 JSON，方便在其他瀏覽器恢復。',
      en: 'Copies current settings as JSON to restore in another browser.',
      ja: '現在の設定を JSON としてコピーし、他のブラウザで復元できます。',
      ko: '현재 설정을 JSON으로 복사해 다른 브라우저에서 복원할 수 있습니다.',
      es: 'Copia los ajustes actuales como JSON para restaurarlos en otro navegador.',
    },
    gen_copy_cfg: { 'zh-CN': '复制配置', 'zh-TW': '複製設定', en: 'Copy Config', ja: '設定をコピー', ko: '설정 복사', es: 'Copiar configuración' },
    gen_cfg_copied: { 'zh-CN': '已复制配置', 'zh-TW': '已複製設定', en: 'Config copied', ja: '設定をコピーしました', ko: '설정을 복사했습니다', es: 'Configuración copiada' },
    gen_copy_failed: { 'zh-CN': '复制失败', 'zh-TW': '複製失敗', en: 'Copy failed', ja: 'コピーに失敗しました', ko: '복사 실패', es: 'Error al copiar' },
    gen_import_t: { 'zh-CN': '导入配置', 'zh-TW': '匯入設定', en: 'Import Config', ja: '設定をインポート', ko: '설정 가져오기', es: 'Importar configuración' },
    gen_import_ph: { 'zh-CN': '粘贴导出的 JSON 配置...', 'zh-TW': '貼上匯出的 JSON 設定...', en: 'Paste exported JSON config...', ja: 'エクスポートした JSON 設定を貼り付け...', ko: '내보낸 JSON 설정 붙여넣기...', es: 'Pega el JSON de configuración...' },
    gen_import_btn: { 'zh-CN': '导入', 'zh-TW': '匯入', en: 'Import', ja: 'インポート', ko: '가져오기', es: 'Importar' },
    gen_cfg_imported: { 'zh-CN': '配置已导入', 'zh-TW': '設定已匯入', en: 'Config imported', ja: '設定をインポートしました', ko: '설정을 가져왔습니다', es: 'Configuración importada' },
    gen_invalid_json: { 'zh-CN': 'JSON 格式无效', 'zh-TW': 'JSON 格式無效', en: 'Invalid JSON format', ja: 'JSON 形式が無効です', ko: '유효하지 않은 JSON 형식', es: 'Formato JSON inválido' },
    gen_reset_t: { 'zh-CN': '恢复默认设置', 'zh-TW': '恢復預設設定', en: 'Reset to Defaults', ja: 'デフォルトに戻す', ko: '기본값으로 복원', es: 'Restablecer valores predeterminados' },
    gen_reset_d: { 'zh-CN': '将所有选项重置为默认值，保留屏蔽记录。', 'zh-TW': '將所有選項重設為預設值，保留封鎖紀錄。', en: 'Resets all options to defaults while keeping block history.', ja: 'ブロック履歴を残したまま、すべての設定を初期化します。', ko: '차단 기록은 유지하면서 모든 옵션을 기본값으로 되돌립니다.', es: 'Restablece todas las opciones conservando el historial de bloqueos.' },
    gen_reset_btn: { 'zh-CN': '恢复默认', 'zh-TW': '恢復預設', en: 'Reset', ja: '初期化', ko: '초기화', es: 'Restablecer' },
    gen_reset_done: { 'zh-CN': '已恢复默认设置', 'zh-TW': '已恢復預設設定', en: 'Restored default settings', ja: 'デフォルト設定に戻しました', ko: '기본 설정으로 복원했습니다', es: 'Ajustes restablecidos' },
    gen_health_t: { 'zh-CN': '网络拦截状态', 'zh-TW': '網路攔截狀態', en: 'Network Interceptor Status', ja: 'ネットワーク監視状態', ko: '네트워크 인터셉터 상태', es: 'Estado del interceptor de red' },
    gen_health_off: { 'zh-CN': '未启用，列表修复、高画质与媒体探测不可用', 'zh-TW': '未啟用，清單修復、高畫質與媒體偵測不可用', en: 'Inactive — list unlock, HD video & media probe unavailable', ja: '無効 — リスト修復・高画質・メディア検出が利用不可', ko: '비활성 — 목록 수정·고화질·미디어 감지 불가', es: 'Inactivo — desbloqueo de listas, HD y detección no disponibles' },
    gen_health_badfmt: { 'zh-CN': '响应格式异常，部分功能可能失效', 'zh-TW': '回應格式異常，部分功能可能失效', en: 'Unexpected response format; some features may fail', ja: 'レスポンス形式異常 — 一部機能が動作しない可能性', ko: '응답 형식 이상 — 일부 기능이 작동하지 않을 수 있음', es: 'Formato de respuesta inesperado; algunas funciones pueden fallar' },
    gen_health_nogql: { 'zh-CN': '未捕获 GraphQL 请求，部分功能可能失效', 'zh-TW': '未擷取 GraphQL 請求，部分功能可能失效', en: 'No GraphQL requests captured; some features may fail', ja: 'GraphQL 未検出 — 一部機能が動作しない可能性', ko: 'GraphQL 요청 미감지 — 일부 기능이 작동하지 않을 수 있음', es: 'No se capturaron solicitudes GraphQL' },
    gen_health_ok: { 'zh-CN': '运行正常', 'zh-TW': '運作正常', en: 'Healthy', ja: '正常稼働中', ko: '정상 작동', es: 'Funcionando bien' },
    gen_health_summary: {
      'zh-CN': '{verdict} · XHR {xhr} · GraphQL {gql}{nonText} · 列表修复 {followPatched} · 画质优化 {m3u8Patched}',
      'zh-TW': '{verdict} · XHR {xhr} · GraphQL {gql}{nonText} · 清單修復 {followPatched} · 畫質最佳化 {m3u8Patched}',
      en: '{verdict} · XHR {xhr} · GraphQL {gql}{nonText} · Lists fixed {followPatched} · HLS HD {m3u8Patched}',
      ja: '{verdict} · XHR {xhr} · GraphQL {gql}{nonText} · リスト修復 {followPatched} · 画質最適化 {m3u8Patched}',
      ko: '{verdict} · XHR {xhr} · GraphQL {gql}{nonText} · 목록 수정 {followPatched} · 화질 최적화 {m3u8Patched}',
      es: '{verdict} · XHR {xhr} · GraphQL {gql}{nonText} · Listas {followPatched} · HLS HD {m3u8Patched}',
    },
    gen_health_nontext: { 'zh-CN': ' · 非文本 {n}', 'zh-TW': ' · 非文字 {n}', en: ' · Non-text {n}', ja: ' · 非テキスト {n}', ko: ' · 비텍스트 {n}', es: ' · No texto {n}' },
    // Hide nav entry / tweet buttons / sidebars
    hide_nav_t: { 'zh-CN': '隐藏左侧栏入口', 'zh-TW': '隱藏左側欄入口', en: 'Hide left sidebar entry', ja: '左サイドバーの入口を非表示', ko: '왼쪽 사이드바 버튼 숨기기', es: 'Ocultar acceso en barra izquierda' },
    hide_nav_d: { 'zh-CN': '隐藏桌面端左侧的增强设置入口，后续可通过脚本菜单打开。', 'zh-TW': '隱藏桌面端左側的增強設定入口，後續可透過腳本選單開啟。', en: 'Hides the Enhancer button in the desktop left sidebar. You can still open settings from the extension menu.', ja: 'デスクトップ左サイドバーの拡張設定ボタンを隠します。今後は拡張メニューから開けます。', ko: '데스크톱 왼쪽 사이드바의 확장 설정 버튼을 숨깁니다. 확장 메뉴에서 계속 열 수 있습니다.', es: 'Oculta el botón de Mejoras en la barra izquierda de escritorio. Aún podrás abrirlo desde el menú del gestor.' },
    hide_nav_restored: { 'zh-CN': '已恢复左侧栏入口', 'zh-TW': '已恢復左側欄入口', en: 'Restored left sidebar entry', ja: '左サイドバーの入口を復元しました', ko: '왼쪽 사이드바 버튼을 복원했습니다', es: 'Acceso lateral restaurado' },
    hide_nav_confirm_t: { 'zh-CN': '隐藏左侧栏入口？', 'zh-TW': '隱藏左側欄入口？', en: 'Hide left sidebar entry?', ja: '左サイドバーの入口を隠しますか？', ko: '왼쪽 사이드바 버튼을 숨길까요?', es: '¿Ocultar el acceso lateral?' },
    hide_nav_confirm_m: { 'zh-CN': '隐藏后，桌面端左侧导航栏将不再显示增强设置按钮。你仍可通过浏览器扩展菜单打开，移动端抽屉入口不受影响。', 'zh-TW': '隱藏後，桌面端左側導覽列將不再顯示增強設定按鈕。你仍可透過瀏覽器擴充功能選單開啟，行動端抽屜入口不受影響。', en: 'The Enhancer button will be hidden from the desktop left sidebar. You can still open this panel from your userscript manager menu; the mobile drawer entry is unaffected.', ja: '非表示にするとデスクトップ左ナビにボタンが出なくなります。ブラウザ拡張メニューからはいつでも開けます（モバイルドロワーには影響しません）。', ko: '숨기면 데스크톱 왼쪽 탐색 메뉴에 버튼이 표시되지 않습니다. 확장 메뉴에서 언제든 열 수 있으며 모바일 서랍에는 영향을 주지 않습니다.', es: 'El botón dejará de mostrarse en la barra lateral de escritorio. Podrás seguir abriendo el panel desde el menú de la extensión.' },
    hide_btn: { 'zh-CN': '隐藏', 'zh-TW': '隱藏', en: 'Hide', ja: '非表示', ko: '숨기기', es: 'Ocultar' },
    hide_nav_done: { 'zh-CN': '已隐藏左侧栏入口，可从扩展菜单打开', 'zh-TW': '已隱藏左側欄入口，可從擴充選單開啟', en: 'Sidebar entry hidden; open via extension menu', ja: '入口を非表示にしました（拡張メニューから開けます）', ko: '사이드바 버튼을 숨겼습니다(확장 메뉴에서 열기 가능)', es: 'Acceso oculto; ábrelo desde el menú de la extensión' },
    hidden_count: { 'zh-CN': '已隐藏 {n} 项', 'zh-TW': '已隱藏 {n} 項', en: '{n} hidden', ja: '{n} 件非表示中', ko: '{n}개 숨김', es: '{n} ocultos' },
    restore_all: { 'zh-CN': '全部恢复', 'zh-TW': '全部恢復', en: 'Restore all', ja: 'すべて戻す', ko: '모두 복원', es: 'Restaurar todo' },
    select_hide_tbtns: { 'zh-CN': '选择要隐藏的推文原生按钮', 'zh-TW': '選擇要隱藏的貼文原生按鈕', en: 'Choose post buttons to hide', ja: '非表示にするポストボタンを選択', ko: '숨길 게시물 버튼 선택', es: 'Elige los botones de publicación a ocultar' },
    restored_tbtns: { 'zh-CN': '已恢复全部推文按钮', 'zh-TW': '已恢復全部貼文按鈕', en: 'Restored all post buttons', ja: 'すべてのポストボタンを復元しました', ko: '모든 게시물 버튼을 복원했습니다', es: 'Todos los botones restaurados' },
    select_hide_left: { 'zh-CN': '选择要隐藏的左侧导航项', 'zh-TW': '選擇要隱藏的左側導覽項目', en: 'Choose left navigation items to hide', ja: '非表示にする左ナビ項目を選択', ko: '숨길 왼쪽 탐색 항목 선택', es: 'Elige elementos de navegación a ocultar' },
    restored_left: { 'zh-CN': '已恢复全部导航项', 'zh-TW': '已恢復全部導覽項目', en: 'Restored all navigation items', ja: 'すべてのナビ項目を復元しました', ko: '모든 탐색 항목을 복원했습니다', es: 'Navegación restaurada' },
    not_shown_on_page: { 'zh-CN': '当前页未显示', 'zh-TW': '目前頁面未顯示', en: 'Not shown on this page', ja: '現在のページでは非表示', ko: '현재 페이지에 없음', es: 'No visible en esta página' },
    select_hide_right: { 'zh-CN': '选择要隐藏的右侧模块与右下角入口', 'zh-TW': '選擇要隱藏的右側模組與右下角入口', en: 'Choose right sidebar modules & floating drawers to hide', ja: '非表示にする右サイドバー項目・右下ドロワーを選択', ko: '숨길 오른쪽 모듈 및 하단 서랍 선택', es: 'Elige módulos de barra derecha y paneles flotantes a ocultar' },
    restored_right: { 'zh-CN': '已恢复全部右侧栏模块', 'zh-TW': '已恢復全部右側欄模組', en: 'Restored all right sidebar modules', ja: 'すべての右サイドバー項目を復元しました', ko: '모든 오른쪽 사이드바 모듈을 복원했습니다', es: 'Módulos de barra derecha restaurados' },
    // Tweet actions & Media download
    copy_link: { 'zh-CN': '复制链接', 'zh-TW': '複製連結', en: 'Copy link', ja: 'リンクをコピー', ko: '링크 복사', es: 'Copiar enlace' },
    copy_tweet_link: { 'zh-CN': '复制推文链接', 'zh-TW': '複製貼文連結', en: 'Copy post link', ja: 'ポストリンクをコピー', ko: '게시물 링크 복사', es: 'Copiar enlace de publicación' },
    copied: { 'zh-CN': '已复制', 'zh-TW': '已複製', en: 'Copied', ja: 'コピー済み', ko: '복사됨', es: 'Copiado' },
    copied_link: { 'zh-CN': '已复制链接', 'zh-TW': '已複製連結', en: 'Link copied', ja: 'リンクをコピーしました', ko: '링크를 복사했습니다', es: 'Enlace copiado' },
    copy_link_parse_fail: { 'zh-CN': '未能解析帖子链接', 'zh-TW': '未能解析貼文連結', en: 'Could not resolve post URL', ja: 'ポストURLを取得できませんでした', ko: '게시물 링크를 가져올 수 없습니다', es: 'No se pudo obtener el enlace' },
    copy_perm_fail: { 'zh-CN': '复制失败，请检查剪贴板权限', 'zh-TW': '複製失敗，請檢查剪貼簿權限', en: 'Copy failed — check clipboard permissions', ja: 'コピー失敗 — クリップボード権限を確認してください', ko: '복사 실패 — 클립보드 권한을 확인하세요', es: 'Error al copiar — revisa permisos del portapapeles' },
    dl_media: { 'zh-CN': '下载媒体', 'zh-TW': '下載媒體', en: 'Download media', ja: 'メディアを保存', ko: '미디어 다운로드', es: 'Descargar medios' },
    dl_all_media: { 'zh-CN': '下载全部媒体 ({n})', 'zh-TW': '下載全部媒體 ({n})', en: 'Download all media ({n})', ja: '全メディアを保存 ({n})', ko: '모든 미디어 다운로드 ({n})', es: 'Descargar todos los medios ({n})' },
    dl_video: { 'zh-CN': '下载视频', 'zh-TW': '下載影片', en: 'Download video', ja: '動画を保存', ko: '동영상 다운로드', es: 'Descargar video' },
    dl_gif: { 'zh-CN': '下载 GIF', 'zh-TW': '下載 GIF', en: 'Download GIF', ja: 'GIF を保存', ko: 'GIF 다운로드', es: 'Descargar GIF' },
    dl_orig_photo: { 'zh-CN': '下载原图', 'zh-TW': '下載原圖', en: 'Download original photo', ja: '原寸画像を保存', ko: '원본 이미지 다운로드', es: 'Descargar foto original' },
    dl_cur_video: { 'zh-CN': '下载当前视频 ({i}/{total})', 'zh-TW': '下載目前影片 ({i}/{total})', en: 'Download current video ({i}/{total})', ja: 'この動画を保存 ({i}/{total})', ko: '현재 동영상 다운로드 ({i}/{total})', es: 'Descargar video actual ({i}/{total})' },
    dl_cur_gif: { 'zh-CN': '下载当前 GIF ({i}/{total})', 'zh-TW': '下載目前 GIF ({i}/{total})', en: 'Download current GIF ({i}/{total})', ja: 'この GIF を保存 ({i}/{total})', ko: '현재 GIF 다운로드 ({i}/{total})', es: 'Descargar GIF actual ({i}/{total})' },
    dl_cur_photo: { 'zh-CN': '下载当前原图 ({i}/{total})', 'zh-TW': '下載目前原圖 ({i}/{total})', en: 'Download current photo ({i}/{total})', ja: 'この原寸画像を保存 ({i}/{total})', ko: '현재 원본 이미지 다운로드 ({i}/{total})', es: 'Descargar foto actual ({i}/{total})' },
    dl_done_prefix: { 'zh-CN': '已下载 · {tip}', 'zh-TW': '已下載 · {tip}', en: 'Downloaded · {tip}', ja: '保存済み · {tip}', ko: '다운로드됨 · {tip}', es: 'Descargado · {tip}' },
    dl_none_found: { 'zh-CN': '未检测到可下载的图片或视频', 'zh-TW': '未偵測到可下載的圖片或影片', en: 'No downloadable photo or video found', ja: 'ダウンロード可能な画像・動画が見つかりません', ko: '다운로드할 이미지나 동영상이 없습니다', es: 'No se encontraron fotos ni videos descargables' },
    dl_downloading: { 'zh-CN': '正在下载...', 'zh-TW': '正在下載...', en: 'Downloading...', ja: '保存中...', ko: '다운로드 중...', es: 'Descargando...' },
    dl_started: { 'zh-CN': '已开始下载', 'zh-TW': '已開始下載', en: 'Download started', ja: 'ダウンロード開始', ko: '다운로드 시작됨', es: 'Descarga iniciada' },
    dl_started_multi: { 'zh-CN': '已开始下载 {ok}/{total} 个媒体文件', 'zh-TW': '已開始下載 {ok}/{total} 個媒體檔案', en: 'Downloading {ok}/{total} media files', ja: '{ok}/{total} 件のメディアを保存開始', ko: '미디어 {ok}/{total}개 다운로드 시작', es: 'Descargando {ok}/{total} archivos' },
    dl_started_video: { 'zh-CN': '已开始下载最高画质视频', 'zh-TW': '已開始下載最高畫質影片', en: 'Downloading highest-quality video', ja: '最高画質動画を保存開始', ko: '최고 화질 동영상 다운로드 시작', es: 'Descargando video en máxima calidad' },
    dl_started_gif: { 'zh-CN': '已开始下载 GIF', 'zh-TW': '已開始下載 GIF', en: 'Downloading GIF', ja: 'GIF を保存開始', ko: 'GIF 다운로드 시작', es: 'Descargando GIF' },
    dl_started_photo: { 'zh-CN': '已开始下载原图', 'zh-TW': '已開始下載原圖', en: 'Downloading original photo', ja: '原寸画像を保存開始', ko: '원본 이미지 다운로드 시작', es: 'Descargando foto original' },
    dl_open_failed: { 'zh-CN': '打开失败项', 'zh-TW': '開啟失敗項目', en: 'Open failed item', ja: '失敗項目を開く', ko: '실패 항목 열기', es: 'Abrir fallido' },
    dl_failed: { 'zh-CN': '下载失败，请检查油猴下载权限或网络', 'zh-TW': '下載失敗，請檢查腳本下載權限或網路', en: 'Download failed — check permissions or network', ja: '保存に失敗しました。権限や通信状態を確認してください', ko: '다운로드 실패 — 권한이나 네트워크를 확인하세요', es: 'Error de descarga — revisa permisos o red' },
    dl_open_new_tab: { 'zh-CN': '在新标签页打开', 'zh-TW': '在新分頁開啟', en: 'Open in new tab', ja: '新しいタブで開く', ko: '새 탭에서 열기', es: 'Abrir en nueva pestaña' },
    // Block / Unblock / Ad Sync
    block_user: { 'zh-CN': '屏蔽 {handle}', 'zh-TW': '封鎖 {handle}', en: 'Block {handle}', ja: '{handle} をブロック', ko: '{handle} 차단', es: 'Bloquear a {handle}' },
    unblock_user: { 'zh-CN': '取消屏蔽 {handle}', 'zh-TW': '取消封鎖 {handle}', en: 'Unblock {handle}', ja: '{handle} のブロック解除', ko: '{handle} 차단 해제', es: 'Desbloquear a {handle}' },
    blocked_toast: { 'zh-CN': '已屏蔽 {handle}', 'zh-TW': '已封鎖 {handle}', en: 'Blocked {handle}', ja: '{handle} をブロックしました', ko: '{handle} 차단됨', es: '{handle} bloqueado' },
    unblocked_toast: { 'zh-CN': '已取消屏蔽 {handle}', 'zh-TW': '已取消封鎖 {handle}', en: 'Unblocked {handle}', ja: '{handle} のブロックを解除しました', ko: '{handle} 차단 해제됨', es: '{handle} desbloqueado' },
    block_failed: { 'zh-CN': '屏蔽 {handle} 失败：{err}', 'zh-TW': '封鎖 {handle} 失敗：{err}', en: 'Failed to block {handle}: {err}', ja: '{handle} のブロックに失敗: {err}', ko: '{handle} 차단 실패: {err}', es: 'Error al bloquear a {handle}: {err}' },
    unblock_failed: { 'zh-CN': '解除屏蔽 {handle} 失败：{err}', 'zh-TW': '解除封鎖 {handle} 失敗：{err}', en: 'Failed to unblock {handle}: {err}', ja: '{handle} のブロック解除に失敗: {err}', ko: '{handle} 차단 해제 실패: {err}', es: 'Error al desbloquear a {handle}: {err}' },
    undo: { 'zh-CN': '撤销', 'zh-TW': '復原', en: 'Undo', ja: '元に戻す', ko: '실행 취소', es: 'Deshacer' },
    view: { 'zh-CN': '查看', 'zh-TW': '檢視', en: 'View', ja: '表示', ko: '보기', es: 'Ver' },
    ad_blocked_prefix: { 'zh-CN': '已屏蔽广告', 'zh-TW': '已封鎖廣告', en: 'Ad blocked', ja: '広告をブロック', ko: '광고 차단됨', es: 'Anuncio bloqueado' },
    ad_unblocked_prefix: { 'zh-CN': '已取消屏蔽', 'zh-TW': '已取消封鎖', en: 'Unblocked', ja: 'ブロック解除', ko: '차단 해제됨', es: 'Desbloqueado' },
    // Sync & Block History panel
    account_id_label: { 'zh-CN': '账号 {uid}', 'zh-TW': '帳號 {uid}', en: 'Account {uid}', ja: 'アカウント {uid}', ko: '계정 {uid}', es: 'Cuenta {uid}' },
    not_logged_in: { 'zh-CN': '未登录', 'zh-TW': '未登入', en: 'Not signed in', ja: '未ログイン', ko: '로그인 안 됨', es: 'Sin sesión' },
    please_login: { 'zh-CN': '请先登录 X', 'zh-TW': '請先登入 X', en: 'Please sign in to X', ja: 'X にログインしてください', ko: '먼저 X에 로그인하세요', es: 'Inicia sesión en X' },
    please_login_refresh: { 'zh-CN': '请先登录 X 后刷新页面', 'zh-TW': '請先登入 X 後重新整理頁面', en: 'Please sign in to X and refresh', ja: 'X にログインしてページを更新してください', ko: 'X에 로그인한 후 새로고침하세요', es: 'Inicia sesión en X y recarga' },
    sync_login_required: { 'zh-CN': '未检测到当前登录账号，请先登录 X', 'zh-TW': '未偵測到目前登入帳號，請先登入 X', en: 'No signed-in account detected; please sign in to X', ja: 'ログイン中のアカウントが検出できません', ko: '로그인된 계정을 감지할 수 없습니다', es: 'No se detectó cuenta activa; inicia sesión en X' },
    sync_up_to_date: { 'zh-CN': '当前账号已同步', 'zh-TW': '目前帳號已同步', en: 'Current account is synced', ja: 'このアカウントは同期済みです', ko: '현재 계정이 동기화되었습니다', es: 'Cuenta sincronizada' },
    sync_already_latest: { 'zh-CN': '当前账号已是最新状态', 'zh-TW': '目前帳號已是最新狀態', en: 'Already up to date', ja: 'すでに最新です', ko: '이미 최신 상태입니다', es: 'Ya está al día' },
    sync_other_tab: { 'zh-CN': '另一个标签页正在同步当前账号', 'zh-TW': '另一個分頁正在同步目前帳號', en: 'Another tab is syncing this account', ja: '別のタブでこのアカウントを同期中です', ko: '다른 탭에서 이 계정을 동기화 중입니다', es: 'Otra pestaña está sincronizando esta cuenta' },
    sync_preparing: { 'zh-CN': '准备同步 {n} 个账号...', 'zh-TW': '準備同步 {n} 個帳號...', en: 'Preparing to sync {n} accounts...', ja: '{n} 件の同期を準備中...', ko: '{n}개 계정 동기화 준비 중...', es: 'Preparando sincronización de {n} cuentas...' },
    sync_checking_rel: { 'zh-CN': '正在校验关注关系 · {from}–{to} / {total}', 'zh-TW': '正在校驗跟隨關係 · {from}–{to} / {total}', en: 'Checking follow status · {from}–{to} / {total}', ja: 'フォロー関係を確認中 · {from}–{to} / {total}', ko: '팔로우 관계 확인 중 · {from}–{to} / {total}', es: 'Verificando seguidos · {from}–{to} / {total}' },
    sync_rel_failed: { 'zh-CN': '关注关系校验失败，HTTP {status}，已暂停同步。如需跳过校验，可关闭「同步时跳过已关注」后重试。', 'zh-TW': '跟隨關係校驗失敗，HTTP {status}，已暫停同步。如需略過校驗，可關閉「同步時略過已跟隨」後重試。', en: 'Relationship check failed (HTTP {status}); sync paused. Disable "Skip followed accounts" to bypass.', ja: 'フォロー関係の確認に失敗しました (HTTP {status})。同期を一時停止しました。', ko: '팔로우 관계 확인 실패 (HTTP {status}). 동기화가 일시정지되었습니다.', es: 'Error al verificar seguidos (HTTP {status}); sincronización pausada.' },
    sync_rel_failed_toast: { 'zh-CN': '关注关系校验失败，已暂停同步', 'zh-TW': '跟隨關係校驗失敗，已暫停同步', en: 'Follow-check failed; sync paused', ja: 'フォロー関係の確認に失敗し、同期を一時停止しました', ko: '팔로우 확인 실패, 동기화 일시정지됨', es: 'Fallo al verificar seguidos; sincronización pausada' },
    sync_rl_wait: { 'zh-CN': '触发频率限制，{sec} 秒后继续...', 'zh-TW': '觸發頻率限制，{sec} 秒後繼續...', en: 'Rate limited, resuming in {sec}s...', ja: 'レート制限中、{sec} 秒後に再開...', ko: '속도 제한됨, {sec}초 후 계속...', es: 'Límite alcanzado, reanudando en {sec}s...' },
    sync_progress: { 'zh-CN': '正在同步 {handle} · {cur} / {total}', 'zh-TW': '正在同步 {handle} · {cur} / {total}', en: 'Syncing {handle} · {cur} / {total}', ja: '{handle} を同期中 · {cur} / {total}', ko: '{handle} 동기화 중 · {cur} / {total}', es: 'Sincronizando {handle} · {cur} / {total}' },
    sync_hard_lock: { 'zh-CN': '账号需要安全验证，同步已暂停。', 'zh-TW': '帳號需要安全驗證，同步已暫停。', en: 'Security check required; sync paused.', ja: 'アカウントのセキュリティ確認が必要なため同期を停止しました。', ko: '계정 보안 확인이 필요해 동기화를 중지했습니다.', es: 'Se requiere verificación de seguridad; sincronización pausada.' },
    sync_rl_paused: { 'zh-CN': '触发频率限制，同步已暂停，请稍后重试。', 'zh-TW': '觸發頻率限制，同步已暫停，請稍後重試。', en: 'Rate limited; sync paused. Please try again later.', ja: 'レート制限のため同期を一時停止しました。', ko: '속도 제한으로 동기화가 일시정지되었습니다.', es: 'Límite de frecuencia alcanzado; sincronización pausada.' },
    sync_stopped: { 'zh-CN': '同步已停止 · 本次新增屏蔽 {n} 个', 'zh-TW': '同步已停止 · 本次新增封鎖 {n} 個', en: 'Sync stopped · Blocked {n} new', ja: '同期停止 · 新規ブロック {n} 件', ko: '동기화 중지 · 새로 차단 {n}개', es: 'Sincronización detenida · {n} bloqueados' },
    sync_done: { 'zh-CN': '同步完成', 'zh-TW': '同步完成', en: 'Sync complete', ja: '同期完了', ko: '동기화 완료', es: 'Sincronización completa' },
    sync_part_new: { 'zh-CN': '新增屏蔽 {n}', 'zh-TW': '新增封鎖 {n}', en: 'Blocked {n}', ja: '新規ブロック {n}', ko: '새로 차단 {n}', es: 'Bloqueados {n}' },
    sync_part_already: { 'zh-CN': '原已屏蔽 {n}', 'zh-TW': '原已封鎖 {n}', en: 'Already blocked {n}', ja: 'ブロック済み {n}', ko: '이미 차단됨 {n}', es: 'Ya bloqueados {n}' },
    sync_part_skipped: { 'zh-CN': '跳过已关注 {n}', 'zh-TW': '略過已跟隨 {n}', en: 'Skipped followed {n}', ja: 'フォロー中スキップ {n}', ko: '팔로우 건너뜀 {n}', es: 'Seguidos omitidos {n}' },
    sync_done_toast: { 'zh-CN': '已同步屏蔽 {n} 个广告账号到 {acct}', 'zh-TW': '已同步封鎖 {n} 個廣告帳號到 {acct}', en: 'Synced {n} ad blocks to {acct}', ja: '{acct} に {n} 件の広告ブロックを同期しました', ko: '{acct}에 광고 계정 {n}개 차단 동기화 완료', es: '{n} bloqueos sincronizados en {acct}' },
    sync_done_notice: { 'zh-CN': '已同步屏蔽 {n} 个广告账号', 'zh-TW': '已同步封鎖 {n} 個廣告帳號', en: 'Synced {n} ad blocks', ja: '{n} 件の広告ブロックを同期しました', ko: '광고 계정 {n}개 차단 동기화됨', es: '{n} bloqueos de anuncios sincronizados' },
    current_account: { 'zh-CN': '当前账号', 'zh-TW': '目前帳號', en: 'current account', ja: '現在のアカウント', ko: '현재 계정', es: 'cuenta actual' },
    pool_stats: { 'zh-CN': '共 {total} 个 · 已同步 {synced} · 待同步 {pending} · 已跳过 {skipped}', 'zh-TW': '共 {total} 個 · 已同步 {synced} · 待同步 {pending} · 已略過 {skipped}', en: '{total} total · {synced} synced · {pending} pending · {skipped} skipped', ja: '計 {total} · 同期済 {synced} · 未同期 {pending} · スキップ {skipped}', ko: '총 {total} · 동기화 {synced} · 대기 {pending} · 건너뜀 {skipped}', es: 'Total {total} · Sinc. {synced} · Pend. {pending} · Omit. {skipped}' },
    sync_stop_btn: { 'zh-CN': '停止同步', 'zh-TW': '停止同步', en: 'Stop Sync', ja: '同期を停止', ko: '동기화 중지', es: 'Detener' },
    sync_stopping: { 'zh-CN': '正在停止同步...', 'zh-TW': '正在停止同步...', en: 'Stopping sync...', ja: '同期を停止中...', ko: '동기화 중지 중...', es: 'Deteniendo sincronización...' },
    sync_now_n: { 'zh-CN': '立即同步 · {n}', 'zh-TW': '立即同步 · {n}', en: 'Sync Now · {n}', ja: '今すぐ同期 · {n}', ko: '지금 동기화 · {n}', es: 'Sincronizar · {n}' },
    sync_check_btn: { 'zh-CN': '检查同步', 'zh-TW': '檢查同步', en: 'Check Sync', ja: '同期を確認', ko: '동기화 확인', es: 'Comprobar' },
    pool_export_btn: { 'zh-CN': '导出名单', 'zh-TW': '匯出名單', en: 'Export', ja: 'エクスポート', ko: '내보내기', es: 'Exportar' },
    pool_export_tip: { 'zh-CN': '用于跨浏览器或跨设备同步（已去除个人账号信息）', 'zh-TW': '用於跨瀏覽器或跨裝置同步（已移除個人帳號資訊）', en: 'For cross-browser/device sync (personal handle stripped)', ja: '他ブラウザ・端末との同期用（個人アカウント名は除外）', ko: '다른 브라우저/기기 동기화용 (개인 계정 정보 제외)', es: 'Para sincronizar entre navegadores (sin tu usuario)' },
    pool_copied: { 'zh-CN': '已复制 {n} 个账号名单', 'zh-TW': '已複製 {n} 個帳號名單', en: 'Copied {n} accounts', ja: '{n} 件のリストをコピーしました', ko: '{n}개 계정 목록을 복사했습니다', es: '{n} cuentas copiadas' },
    pool_import_btn: { 'zh-CN': '导入名单', 'zh-TW': '匯入名單', en: 'Import', ja: 'インポート', ko: '가져오기', es: 'Importar' },
    collapse_btn: { 'zh-CN': '收起', 'zh-TW': '收合', en: 'Hide', ja: '閉じる', ko: '접기', es: 'Ocultar' },
    clear_btn: { 'zh-CN': '清空', 'zh-TW': '清空', en: 'Clear', ja: 'クリア', ko: '비우기', es: 'Limpiar' },
    pool_cleared_status: { 'zh-CN': '共享屏蔽库已清空，不影响已屏蔽账号', 'zh-TW': '共享封鎖庫已清空，不影響已封鎖帳號', en: 'Shared blocklist cleared (already-blocked accounts unaffected)', ja: '共有リストをクリアしました（ブロック済みには影響しません）', ko: '공유 차단 목록을 비웠습니다 (이미 차단된 계정은 유지됨)', es: 'Lista vaciada (no afecta a cuentas ya bloqueadas)' },
    pool_cleared_toast: { 'zh-CN': '已清空共享屏蔽库', 'zh-TW': '已清空共享封鎖庫', en: 'Cleared shared blocklist', ja: '共有ブロックリストをクリアしました', ko: '공유 차단 목록을 비웠습니다', es: 'Lista compartida vaciada' },
    pool_hint: { 'zh-CN': '同浏览器账号自动共享名单；跨浏览器或跨设备可使用导入与导出。', 'zh-TW': '同瀏覽器帳號自動共享名單；跨瀏覽器或跨裝置可使用匯入與匯出。', en: 'Accounts in the same browser share this list automatically; use Export/Import across browsers.', ja: '同一ブラウザ内のアカウントで自動共有されます。別ブラウザにはエクスポート/インポートをご利用ください。', ko: '같은 브라우저 계정은 자동 공유되며 다른 브라우저에서는 내보내기/가져오기를 사용하세요.', es: 'Se comparte automáticamente en este navegador; usa Exportar/Importar entre dispositivos.' },
    pool_import_ph: { 'zh-CN': '粘贴导出的 JSON 名单...', 'zh-TW': '貼上匯出的 JSON 名單...', en: 'Paste exported JSON list...', ja: 'エクスポートした JSON リストを貼り付け...', ko: '내보낸 JSON 목록 붙여넣기...', es: 'Pega el JSON de la lista...' },
    pool_imported_status: { 'zh-CN': '导入完成，新增 {n} 个账号', 'zh-TW': '匯入完成，新增 {n} 個帳號', en: 'Imported {n} new accounts', ja: 'インポート完了（新規 {n} 件）', ko: '가져오기 완료 ({n}개 추가)', es: 'Importadas {n} cuentas nuevas' },
    pool_imported_toast: { 'zh-CN': '已合并 {n} 个新账号', 'zh-TW': '已合併 {n} 個新帳號', en: 'Merged {n} new accounts', ja: '{n} 件を統合しました', ko: '{n}개 새 계정 병합됨', es: '{n} cuentas combinadas' },
    history_summary: { 'zh-CN': '共 {total} 条 · 手动 {manual} · 自动 {auto} · 同步 {sync}', 'zh-TW': '共 {total} 筆 · 手動 {manual} · 自動 {auto} · 同步 {sync}', en: '{total} total · {manual} manual · {auto} auto · {sync} synced', ja: '計 {total} · 手動 {manual} · 自動 {auto} · 同期 {sync}', ko: '총 {total} · 수동 {manual} · 자동 {auto} · 동기화 {sync}', es: 'Total {total} · Manual {manual} · Auto {auto} · Sinc. {sync}' },
    history_cleared: { 'zh-CN': '已清空当前账号记录，不影响已屏蔽账号', 'zh-TW': '已清空目前帳號紀錄，不影響已封鎖帳號', en: 'Cleared current account history (blocks unaffected)', ja: 'このアカウントの履歴をクリアしました', ko: '현재 계정 기록을 비웠습니다', es: 'Historial de la cuenta vaciado' },
    history_empty: { 'zh-CN': '暂无屏蔽记录', 'zh-TW': '尚無封鎖紀錄', en: 'No block history yet', ja: 'ブロック履歴はありません', ko: '차단 기록이 없습니다', es: 'Sin historial de bloqueos' },
    tag_auto: { 'zh-CN': '自动', 'zh-TW': '自動', en: 'Auto', ja: '自動', ko: '자동', es: 'Auto' },
    tag_sync: { 'zh-CN': '同步', 'zh-TW': '同步', en: 'Sync', ja: '同期', ko: '동기화', es: 'Sinc.' },
    tag_manual: { 'zh-CN': '手动', 'zh-TW': '手動', en: 'Manual', ja: '手動', ko: '수동', es: 'Manual' },
    unblock_btn: { 'zh-CN': '取消屏蔽', 'zh-TW': '取消封鎖', en: 'Unblock', ja: '解除', ko: '차단 해제', es: 'Desbloquear' },
    processing_btn: { 'zh-CN': '处理中...', 'zh-TW': '處理中...', en: 'Working...', ja: '処理中...', ko: '처리 중...', es: 'Procesando...' },
    // Rate-limit & Retry UI
    rl_isolated: { 'zh-CN': '独立隔离', 'zh-TW': '獨立隔離', en: 'Isolated', ja: 'アカウント分離', ko: '독립 격리', es: 'Aislado' },
    rl_other_accounts: { 'zh-CN': '其余 {accts} 个账号有 {tasks} 项待重试任务，切换后将继续。', 'zh-TW': '其餘 {accts} 個帳號有 {tasks} 項待重試任務，切換後將繼續。', en: '{tasks} queued tasks across {accts} other account(s) will resume upon switching.', ja: '他の {accts} アカウントに {tasks} 件の待機タスクがあります（切替後に再開）。', ko: '다른 {accts}개 계정에 {tasks}개의 대기 작업이 있습니다(계정 전환 시 재개).', es: '{tasks} tareas pendientes en otras {accts} cuenta(s) se reanudarán al cambiar.' },
    rl_cooling_prefix: { 'zh-CN': '冷却中 · 剩余 ', 'zh-TW': '冷卻中 · 剩餘 ', en: 'Cooling down · ', ja: 'クールダウン中 · 残り ', ko: '쿨다운 중 · 남은 시간 ', es: 'Enfriamiento · ' },
    rl_cooling_done: { 'zh-CN': '冷却已结束', 'zh-TW': '冷卻已結束', en: 'Cooldown ended', ja: 'クールダウン終了', ko: '쿨다운 종료', es: 'Enfriamiento terminado' },
    rl_normal: { 'zh-CN': '正常', 'zh-TW': '正常', en: 'Ready', ja: '正常', ko: '정상', es: 'Normal' },
    rl_reset_cd_btn: { 'zh-CN': '重置', 'zh-TW': '重設', en: 'Reset', ja: 'リセット', ko: '재설정', es: 'Restablecer' },
    rl_reset_cd_toast: { 'zh-CN': '已重置「{cat}」冷却状态', 'zh-TW': '已重設「{cat}」冷卻狀態', en: 'Reset "{cat}" cooldown', ja: '「{cat}」のクールダウンをリセットしました', ko: '"{cat}" 쿨다운을 재설정했습니다', es: 'Enfriamiento de "{cat}" restablecido' },
    rl_queue_summary: { 'zh-CN': '共 {total} 项 · 待重试 {pending} · 已暂停 {paused}', 'zh-TW': '共 {total} 項 · 待重試 {pending} · 已暫停 {paused}', en: '{total} total · {pending} pending · {paused} paused', ja: '計 {total} · 待機 {pending} · 一時停止 {paused}', ko: '총 {total} · 대기 {pending} · 일시정지 {paused}', es: 'Total {total} · Pend. {pending} · Paus. {paused}' },
    rl_retry_all: { 'zh-CN': '重试全部', 'zh-TW': '重試全部', en: 'Retry All', ja: 'すべて再試行', ko: '모두 재시도', es: 'Reintentar todo' },
    rl_retrying: { 'zh-CN': '重试中...', 'zh-TW': '重試中...', en: 'Retrying...', ja: '再試行中...', ko: '재시도 중...', es: 'Reintentando...' },
    rl_queue_cleared: { 'zh-CN': '已清空待重试队列', 'zh-TW': '已清空待重試佇列', en: 'Cleared retry queue', ja: '待機キューをクリアしました', ko: '재시도 대기열을 비웠습니다', es: 'Cola de reintentos vaciada' },
    rl_queue_empty: { 'zh-CN': '暂无待重试任务', 'zh-TW': '尚無待重試任務', en: 'No queued retries', ja: '待機中のタスクはありません', ko: '대기 중인 작업이 없습니다', es: 'No hay reintentos pendientes' },
    rl_paused_reason: { 'zh-CN': '已暂停 · {reason}', 'zh-TW': '已暫停 · {reason}', en: 'Paused · {reason}', ja: '一時停止 · {reason}', ko: '일시정지 · {reason}', es: 'Pausado · {reason}' },
    rl_can_manual_retry: { 'zh-CN': '可手动重试', 'zh-TW': '可手動重試', en: 'Manual retry available', ja: '手動で再試行可能', ko: '수동 재시도 가능', es: 'Reintento manual disponible' },
    rl_retry_in_prefix: { 'zh-CN': '约 ', 'zh-TW': '約 ', en: 'Retry in ', ja: '約 ', ko: '약 ', es: 'Reintento en ' },
    rl_retry_in_suffix: { 'zh-CN': ' 后重试', 'zh-TW': ' 後重試', en: '', ja: ' 後に再試行', ko: ' 후 재시도', es: '' },
    rl_retry_soon: { 'zh-CN': '即将重试', 'zh-TW': '即將重試', en: 'Retrying soon', ja: 'まもなく再試行', ko: '곧 재시도', es: 'Pronto' },
    rl_attempt_n: { 'zh-CN': '第 {cur}/{max} 次', 'zh-TW': '第 {cur}/{max} 次', en: 'Attempt {cur}/{max}', ja: '{cur}/{max} 回目', ko: '{cur}/{max}회 시도', es: 'Intento {cur}/{max}' },
    retry_btn: { 'zh-CN': '重试', 'zh-TW': '重試', en: 'Retry', ja: '再試行', ko: '재시도', es: 'Reintentar' },
    remove_btn: { 'zh-CN': '移除', 'zh-TW': '移除', en: 'Remove', ja: '削除', ko: '제거', es: 'Quitar' },
    count_items: { 'zh-CN': '共 {n} 条', 'zh-TW': '共 {n} 筆', en: '{n} entries', ja: '計 {n} 件', ko: '총 {n}개', es: '{n} registros' },
    rl_done_empty: { 'zh-CN': '暂无重试记录', 'zh-TW': '尚無重試紀錄', en: 'No completed retries yet', ja: 'リトライ履歴はありません', ko: '재시도 기록이 없습니다', es: 'Sin historial de reintentos' },
    rl_done_tag: { 'zh-CN': '已{act}', 'zh-TW': '已{act}', en: 'Done: {act}', ja: '{act}完了', ko: '{act} 완료', es: 'Hecho: {act}' },
    rl_act_follow: { 'zh-CN': '关注', 'zh-TW': '跟隨', en: 'Follow', ja: 'フォロー', ko: '팔로우', es: 'Seguir' },
    rl_act_unfollow: { 'zh-CN': '取消关注', 'zh-TW': '取消跟隨', en: 'Unfollow', ja: 'フォロー解除', ko: '언팔로우', es: 'Dejar de seguir' },
    rl_act_block: { 'zh-CN': '屏蔽', 'zh-TW': '封鎖', en: 'Block', ja: 'ブロック', ko: '차단', es: 'Bloquear' },
    rl_act_unblock: { 'zh-CN': '取消屏蔽', 'zh-TW': '取消封鎖', en: 'Unblock', ja: 'ブロック解除', ko: '차단 해제', es: 'Desbloquear' },
    rl_hard_lock_toast: { 'zh-CN': '账号需要安全验证，已暂停自动重试', 'zh-TW': '帳號需要安全驗證，已暫停自動重試', en: 'Security check required; auto-retry paused', ja: 'セキュリティ確認が必要なため自動リトライを停止しました', ko: '보안 확인이 필요해 자동 재시도를 중지했습니다', es: 'Verificación de seguridad requerida; reintentos pausados' },
    rl_draining_toast: { 'zh-CN': '正在执行重试队列，请稍候', 'zh-TW': '正在執行重試佇列，請稍候', en: 'Retry queue is already running', ja: 'リトライを実行中です。しばらくお待ちください', ko: '재시도 대기열이 실행 중입니다', es: 'La cola de reintentos ya está en curso' },
    rl_other_tab_toast: { 'zh-CN': '另一个标签页正在执行当前账号的重试队列', 'zh-TW': '另一個分頁正在執行目前帳號的重試佇列', en: 'Another tab is running retries for this account', ja: '別のタブでこのアカウントのリトライを実行中です', ko: '다른 탭에서 이 계정의 재시도를 실행 중입니다', es: 'Otra pestaña está ejecutando los reintentos' },
    rl_daily_paused: { 'zh-CN': '{act} {target} 已达每日上限，已暂停{acct}', 'zh-TW': '{act} {target} 已達每日上限，已暫停{acct}', en: '{act} {target} hit daily limit; paused{acct}', ja: '{act} {target} は1日の上限に達したため一時停止しました{acct}', ko: '{act} {target} 일일 한도 도달로 일시정지됨{acct}', es: '{act} {target} alcanzó el límite diario; pausado{acct}' },
    rl_queued_toast: { 'zh-CN': '{act} {target} 受频率限制，约 {cd} 后自动重试{acct}', 'zh-TW': '{act} {target} 受頻率限制，約 {cd} 後自動重試{acct}', en: '{act} {target} rate-limited; auto-retrying in {cd}{acct}', ja: '{act} {target} は制限中、約 {cd} 後に自動再試行します{acct}', ko: '{act} {target} 속도 제한됨, 약 {cd} 후 자동 재시도{acct}', es: '{act} {target} limitado; reintentando en {cd}{acct}' },
    rl_auto_done_toast: { 'zh-CN': '已自动{act} {target}{acct}', 'zh-TW': '已自動{act} {target}{acct}', en: 'Auto-completed: {act} {target}{acct}', ja: '自動で{act}しました: {target}{acct}', ko: '자동 {act} 완료: {target}{acct}', es: 'Completado automáticamente: {act} {target}{acct}' },
    rl_removed_perm: { 'zh-CN': '已移除无法完成的任务 {target}', 'zh-TW': '已移除無法完成的任務 {target}', en: 'Removed uncompletable task {target}', ja: '実行不可のタスク {target} を削除しました', ko: '완료할 수 없는 작업 {target} 제거됨', es: 'Tarea no completable eliminada: {target}' },
    rl_still_limited: { 'zh-CN': '仍受频率限制，约 {cd} 后重试', 'zh-TW': '仍受頻率限制，約 {cd} 後重試', en: 'Still rate-limited; retrying in {cd}', ja: 'まだ制限中です。約 {cd} 後に再試行します', ko: '아직 속도 제한 중입니다. 약 {cd} 후 재시도', es: 'Aún limitado; reintentando en {cd}' },
    rl_err_security: { 'zh-CN': '需要安全验证', 'zh-TW': '需要安全驗證', en: 'Security check required', ja: 'セキュリティ確認が必要', ko: '보안 확인 필요', es: 'Verificación requerida' },
    rl_err_account: { 'zh-CN': '账号状态异常', 'zh-TW': '帳號狀態異常', en: 'Account restricted', ja: 'アカウント状態異常', ko: '계정 상태 이상', es: 'Cuenta restringida' },
    rl_err_target: { 'zh-CN': '目标账号不可操作', 'zh-TW': '目標帳號不可操作', en: 'Target account unavailable', ja: '対象アカウントは操作不可', ko: '대상 계정을 처리할 수 없음', es: 'Cuenta objetivo no disponible' },
    rl_err_daily: { 'zh-CN': '已达每日上限', 'zh-TW': '已達每日上限', en: 'Daily limit reached', ja: '1日の上限に到達', ko: '일일 한도 도달', es: 'Límite diario alcanzado' },
    rl_err_follow_rl: { 'zh-CN': '关注频率受限', 'zh-TW': '跟隨頻率受限', en: 'Follow rate-limited', ja: 'フォロー頻度制限', ko: '팔로우 속도 제한', es: 'Límite de seguimientos' },
    rl_err_req_rl: { 'zh-CN': '请求频率受限', 'zh-TW': '請求頻率受限', en: 'Rate-limited', ja: 'リクエスト制限', ko: '요청 속도 제한', es: 'Límite de solicitudes' },
    rl_err_retry_later: { 'zh-CN': '请求频率受限，约 {cd} 后可重试', 'zh-TW': '請求頻率受限，約 {cd} 後可重試', en: 'Rate-limited; retry in ~{cd}', ja: '制限中、約 {cd} 後に再試行可能', ko: '속도 제한됨, 약 {cd} 후 재시도 가능', es: 'Limitado; reintenta en ~{cd}' },
    // Follow list filter & search
    follow_only_unfollowed: { 'zh-CN': '仅看未关注', 'zh-TW': '僅看未跟隨', en: 'Unfollowed only', ja: '未フォローのみ', ko: '미팔로우만', es: 'Solo no seguidos' },
    follow_only_unfollowed_aria: { 'zh-CN': '仅看未关注，忽略已关注', 'zh-TW': '僅看未跟隨，忽略已跟隨', en: 'Show unfollowed accounts only', ja: '未フォローのみ表示（フォロー済みを隠す）', ko: '미팔로우 계정만 보기', es: 'Mostrar solo cuentas no seguidas' },
    follow_ignore_followed_tip: { 'zh-CN': '忽略已关注', 'zh-TW': '忽略已跟隨', en: 'Hide followed', ja: 'フォロー済みを隠す', ko: '팔로우 중 숨기기', es: 'Ocultar seguidos' },
    follow_search_ph: { 'zh-CN': '搜索当前列表用户...', 'zh-TW': '搜尋目前清單使用者...', en: 'Search users in this list...', ja: 'この一覧のユーザーを検索...', ko: '이 목록의 사용자 검색...', es: 'Buscar en esta lista...' },
    follow_search_ph_short: { 'zh-CN': '搜索当前列表...', 'zh-TW': '搜尋目前清單...', en: 'Search list...', ja: '一覧を検索...', ko: '목록 검색...', es: 'Buscar lista...' },
    follow_search_clear: { 'zh-CN': '清空搜索', 'zh-TW': '清空搜尋', en: 'Clear search', ja: '検索をクリア', ko: '검색 지우기', es: 'Limpiar búsqueda' },
    follow_hide_new_n: { 'zh-CN': '收起新关注 ({n})', 'zh-TW': '收合新跟隨 ({n})', en: 'Hide new ({n})', ja: '新規を隠す ({n})', ko: '새 팔로우 숨기기 ({n})', es: 'Ocultar nuevos ({n})' },
    follow_kept_new_note: { 'zh-CN': '已保留本页刚关注的 {n} 位用户', 'zh-TW': '已保留本頁剛跟隨的 {n} 位使用者', en: 'Keeping {n} newly followed user(s) visible', ja: 'このページでフォローした {n} 人を表示中', ko: '이 페이지에서 방금 팔로우한 {n}명 유지 중', es: 'Mostrando {n} usuario(s) recién seguido(s)' },
    follow_hide_new_tip: { 'zh-CN': '隐藏本页刚关注的用户', 'zh-TW': '隱藏本頁剛跟隨的使用者', en: 'Collapse accounts you just followed on this page', ja: 'このページでフォローしたユーザーを折りたたむ', ko: '이 페이지에서 방금 팔로우한 사용자 숨기기', es: 'Ocultar usuarios que acabas de seguir aquí' },
    follow_match_stat: { 'zh-CN': '匹配 {m} / {t}', 'zh-TW': '符合 {m} / {t}', en: '{m} / {t}', ja: '一致 {m} / {t}', ko: '일치 {m} / {t}', es: '{m} / {t}' },
    follow_unlocked: { 'zh-CN': '完整列表已解锁 ({n}人{end})', 'zh-TW': '完整清單已解鎖 ({n}人{end})', en: 'Full list unlocked ({n}{end})', ja: '全件解除済み ({n}人{end})', ko: '전체 목록 해제됨 ({n}명{end})', es: 'Lista completa ({n}{end})' },
    follow_unlocked_short: { 'zh-CN': '已解锁 {n}', 'zh-TW': '已解鎖 {n}', en: 'Unlocked {n}', ja: '解除済 {n}', ko: '해제됨 {n}', es: 'Completo {n}' },
    follow_end_mark: { 'zh-CN': ' · 已到底', 'zh-TW': ' · 已到底', en: ' · End', ja: ' · 最後まで', ko: ' · 끝', es: ' · Fin' },
    follow_loaded_n: { 'zh-CN': '已加载 {n}人', 'zh-TW': '已載入 {n}人', en: 'Loaded {n}', ja: '{n}人読み込み済', ko: '{n}명 로드됨', es: '{n} cargados' },
    follow_loaded_short: { 'zh-CN': '已加载 {n}', 'zh-TW': '已載入 {n}', en: 'Loaded {n}', ja: '取得 {n}', ko: '로드 {n}', es: 'Cargados {n}' },
    follow_all_hidden: { 'zh-CN': '当前列表已加载的 {n} 位用户均已关注（或为本人），关闭上方开关可查看全部。', 'zh-TW': '目前清單已載入的 {n} 位使用者均已跟隨（或為本人），關閉上方開關可查看全部。', en: 'All {n} loaded users are already followed (or yourself). Turn off the switch above to view all.', ja: '読み込み済みの {n} 人はすべてフォロー済み（または本人）です。上のスイッチをオフにすると全員表示されます。', ko: '로드된 {n}명이 모두 팔로우 중(또는 본인)입니다. 위 스위치를 끄면 전체를 볼 수 있습니다.', es: 'Los {n} usuarios cargados ya están seguidos (o eres tú). Desactiva el interruptor para ver todos.' },
    follow_loading_native: { 'zh-CN': '正在加载完整列表（原生续载 · 已索引 {loaded} 人）· 已匹配 {matched} 人', 'zh-TW': '正在載入完整清單（原生續載 · 已索引 {loaded} 人）· 已符合 {matched} 人', en: 'Loading full list (native · {loaded} indexed) · {matched} matched', ja: '全件読み込み中（ネイティブ · {loaded}人取得）· 一致 {matched}人', ko: '전체 목록 불러오는 중 (네이티브 · {loaded}명) · 일치 {matched}명', es: 'Cargando lista (nativo · {loaded}) · {matched} coincidencias' },
    follow_loading_api: { 'zh-CN': '正在加载完整列表（已索引 {loaded} 人）· 已匹配 {matched} 人', 'zh-TW': '正在載入完整清單（已索引 {loaded} 人）· 已符合 {matched} 人', en: 'Loading full list ({loaded} indexed) · {matched} matched', ja: '全件読み込み中（{loaded}人取得）· 一致 {matched}人', ko: '전체 목록 불러오는 중 ({loaded}명) · 일치 {matched}명', es: 'Cargando lista ({loaded}) · {matched} coincidencias' },
    follow_matched_all: { 'zh-CN': '在全部 {loaded} 人中匹配到 {matched} 人', 'zh-TW': '在全部 {loaded} 人中符合 {matched} 人', en: '{matched} matches out of all {loaded} users', ja: '全 {loaded} 人中 {matched} 人が一致', ko: '전체 {loaded}명 중 {matched}명 일치', es: '{matched} coincidencias de {loaded} usuarios' },
    follow_matched_loaded: { 'zh-CN': '在已加载的 {loaded} 人中匹配到 {matched} 人', 'zh-TW': '在已載入的 {loaded} 人中符合 {matched} 人', en: '{matched} matches in {loaded} loaded users', ja: '読み込み済み {loaded} 人中 {matched} 人が一致', ko: '로드된 {loaded}명 중 {matched}명 일치', es: '{matched} coincidencias en {loaded} cargados' },
    follow_hidden_extra: { 'zh-CN': '（另有 {n} 位已关注被隐藏）', 'zh-TW': '（另有 {n} 位已跟隨被隱藏）', en: ' ({n} followed hidden)', ja: '（他にフォロー済み {n} 人を非表示）', ko: ' (팔로우 중 {n}명 숨김)', es: ' ({n} seguidos ocultos)' },
    follow_stop_load: { 'zh-CN': '停止加载', 'zh-TW': '停止載入', en: 'Stop', ja: '読み込み停止', ko: '로드 중지', es: 'Detener' },
    follow_load_all: { 'zh-CN': '加载完整列表', 'zh-TW': '載入完整清單', en: 'Load Full List', ja: '全件読み込む', ko: '전체 목록 불러오기', es: 'Cargar lista completa' },
    follow_load_all_tip: { 'zh-CN': '自动翻页加载剩余用户以便全量搜索', 'zh-TW': '自動翻頁載入剩餘使用者以便全量搜尋', en: 'Automatically paginate remaining users for full-list search', ja: '残りのユーザーを自動取得して全件検索します', ko: '나머지 사용자를 자동 페이징해 전체 검색합니다', es: 'Pagina automáticamente los usuarios restantes para búsqueda completa' },
    follow_empty_nodata: { 'zh-CN': '暂未获取到当前列表用户数据，请稍候或滚动列表后再试。', 'zh-TW': '暫未取得目前清單使用者資料，請稍候或捲動清單後再試。', en: 'No user data indexed yet; wait a moment or scroll the list first.', ja: 'まだ一覧データが取得できていません。少し待つかスクロールしてお試しください。', ko: '아직 목록 데이터가 없습니다. 잠시 기다리거나 스크롤한 뒤 다시 시도하세요.', es: 'Aún no hay datos indexados; espera un momento o desplaza la lista.' },
    follow_empty_hidden: { 'zh-CN': '未找到匹配的未关注用户（另有 {n} 位匹配用户已关注，关闭上方「仅看未关注」可查看）。', 'zh-TW': '未找到符合的未跟隨使用者（另有 {n} 位符合使用者已跟隨，關閉上方「僅看未跟隨」可查看）。', en: 'No unfollowed matches ({n} followed matches hidden — disable "Unfollowed only" to view).', ja: '一致する未フォローユーザーはいません（フォロー済み {n} 人が非表示）。', ko: '일치하는 미팔로우 사용자가 없습니다(팔로우 중 {n}명 숨김).', es: 'Sin coincidencias no seguidas ({n} seguidos ocultos).' },
    follow_empty_more: { 'zh-CN': '在已加载的 {loaded} 人中未找到「{q}」，点击右上角「加载完整列表」可继续搜索剩余用户。', 'zh-TW': '在已載入的 {loaded} 人中未找到「{q}」，點擊右上角「載入完整清單」可繼續搜尋剩餘使用者。', en: 'No match for "{q}" in {loaded} loaded users. Click "Load Full List" to search remaining users.', ja: '読み込み済み {loaded} 人に「{q}」は見つかりませんでした。「全件読み込む」で続きを検索できます。', ko: '로드된 {loaded}명에서 "{q}"을(를) 찾지 못했습니다. "전체 목록 불러오기"를 눌러 계속 검색하세요.', es: 'Sin resultados para "{q}" en {loaded} cargados. Haz clic en "Cargar lista completa".' },
    follow_empty_done: { 'zh-CN': '未在当前列表的 {loaded} 位用户中找到「{q}」。', 'zh-TW': '未在目前清單的 {loaded} 位使用者中找到「{q}」。', en: 'No match for "{q}" across all {loaded} users.', ja: '全 {loaded} 人の中に「{q}」は見つかりませんでした。', ko: '전체 {loaded}명에서 "{q}"을(를) 찾지 못했습니다.', es: 'No se encontró "{q}" entre los {loaded} usuarios.' },
    follows_you: { 'zh-CN': '关注了你', 'zh-TW': '跟隨了你', en: 'Follows you', ja: 'フォローされています', ko: '나를 팔로우합니다', es: 'Te sigue' },
    btn_pending: { 'zh-CN': '等待批准', 'zh-TW': '等待核准', en: 'Pending', ja: '承認待ち', ko: '요청됨', es: 'Pendiente' },
    btn_following: { 'zh-CN': '正在关注', 'zh-TW': '正在跟隨', en: 'Following', ja: 'フォロー中', ko: '팔로잉', es: 'Siguiendo' },
    btn_follow_back: { 'zh-CN': '回关', 'zh-TW': '回追', en: 'Follow back', ja: 'フォローバック', ko: '맞팔로우', es: 'Seguir también' },
    btn_follow: { 'zh-CN': '关注', 'zh-TW': '跟隨', en: 'Follow', ja: 'フォロー', ko: '팔로우', es: 'Seguir' },
    follow_action_fail: { 'zh-CN': '{act}失败：{err}', 'zh-TW': '{act}失敗：{err}', en: '{act} failed: {err}', ja: '{act}に失敗: {err}', ko: '{act} 실패: {err}', es: 'Error en {act}: {err}' },
    follow_more_note: { 'zh-CN': '仅展示前 {max} 条匹配结果（共 {total} 条），请输入更精确的名字、用户名或简介关键词。', 'zh-TW': '僅顯示前 {max} 筆符合結果（共 {total} 筆），請輸入更精確的名字、使用者名稱或簡介關鍵字。', en: 'Showing first {max} of {total} matches — type a more specific name, @handle, or bio keyword.', ja: '全 {total} 件のうち上位 {max} 件のみ表示中。より具体的な名前・@ID・プロフィール語句を入力してください。', ko: '총 {total}건 중 상위 {max}건만 표시합니다. 더 정확한 이름, @아이디 또는 자기소개 키워드를 입력하세요.', es: 'Mostrando {max} de {total} resultados — escribe un nombre, @usuario o palabra clave de biografía más precisa.' },
    // Inline Likes & Video player
    likes_unknown_user: { 'zh-CN': '未知用户', 'zh-TW': '未知使用者', en: 'Unknown user', ja: '不明なユーザー', ko: '알 수 없는 사용자', es: 'Usuario desconocido' },
    likes_rl_err: { 'zh-CN': '请求过于频繁，请约 {sec} 秒后重试', 'zh-TW': '請求過於頻繁，請約 {sec} 秒後重試', en: 'Too many requests; retry in ~{sec}s', ja: 'リクエストが多すぎます。約 {sec} 秒後に再試行してください', ko: '요청이 너무 많습니다. 약 {sec}초 후 다시 시도하세요', es: 'Demasiadas solicitudes; reintenta en ~{sec}s' },
    likes_qid_err: { 'zh-CN': '接口已更新，打开一次「历史」中的喜欢即可自动同步', 'zh-TW': '介面已更新，開啟一次「歷史」中的喜歡即可自動同步', en: 'API updated — open Likes in History once to sync automatically', ja: 'API が更新されました。「履歴」のいいねを一度開くと自動同期されます', ko: 'API가 변경되었습니다. "기록"의 마음에 들어요를 한 번 열면 자동 동기화됩니다', es: 'API actualizada — abre Me gusta en Historial una vez para sincronizar' },
    likes_net_err: { 'zh-CN': '加载失败，请稍后重试', 'zh-TW': '載入失敗，請稍後重試', en: 'Failed to load; please try again', ja: '読み込みに失敗しました。後ほど再試行してください', ko: '불러오지 못했습니다. 잠시 후 다시 시도하세요', es: 'Error al cargar; inténtalo de nuevo' },
    likes_parse_err: { 'zh-CN': '暂时无法加载，可前往历史记录查看', 'zh-TW': '暫時無法載入，可前往歷史紀錄檢視', en: 'Unable to load right now; view in History', ja: '現在読み込めません。履歴からご覧ください', ko: '지금은 불러올 수 없습니다. 기록에서 확인하세요', es: 'No se pudo cargar; ver en el historial' },
    likes_like: { 'zh-CN': '喜欢', 'zh-TW': '喜歡', en: 'Like', ja: 'いいね', ko: '마음에 들어요', es: 'Me gusta' },
    likes_unlike: { 'zh-CN': '取消喜欢', 'zh-TW': '取消喜歡', en: 'Unlike', ja: 'いいねを取り消す', ko: '마음에 들어요 취소', es: 'Quitar Me gusta' },
    likes_like_fail: { 'zh-CN': '点赞失败，请稍后重试', 'zh-TW': '按讚失敗，請稍後重試', en: 'Like failed; try again later', ja: 'いいねに失敗しました', ko: '마음에 들어요 실패', es: 'Error al dar Me gusta' },
    likes_unlike_fail: { 'zh-CN': '取消点赞失败，请稍后重试', 'zh-TW': '取消按讚失敗，請稍後重試', en: 'Unlike failed; try again later', ja: 'いいね解除に失敗しました', ko: '마음에 들어요 취소 실패', es: 'Error al quitar Me gusta' },
    likes_bm_add: { 'zh-CN': '添加书签', 'zh-TW': '加入書籤', en: 'Bookmark', ja: 'ブックマークに追加', ko: '북마크 추가', es: 'Guardar' },
    likes_bm_del: { 'zh-CN': '取消书签', 'zh-TW': '移除書籤', en: 'Remove Bookmark', ja: 'ブックマークを削除', ko: '북마크 제거', es: 'Quitar de Guardados' },
    likes_bm_add_fail: { 'zh-CN': '添加书签失败', 'zh-TW': '加入書籤失敗', en: 'Bookmark failed', ja: 'ブックマーク追加に失敗', ko: '북마크 추가 실패', es: 'Error al guardar' },
    likes_bm_del_fail: { 'zh-CN': '取消书签失败', 'zh-TW': '移除書籤失敗', en: 'Failed to remove bookmark', ja: 'ブックマーク削除に失敗', ko: '북마크 제거 실패', es: 'Error al quitar de Guardados' },
    likes_bm_added: { 'zh-CN': '已添加到书签', 'zh-TW': '已加入書籤', en: 'Added to Bookmarks', ja: 'ブックマークに追加しました', ko: '북마크에 추가됨', es: 'Añadido a Guardados' },
    likes_bm_removed: { 'zh-CN': '已从书签移除', 'zh-TW': '已從書籤移除', en: 'Removed from Bookmarks', ja: 'ブックマークから削除しました', ko: '북마크에서 제거됨', es: 'Quitado de Guardados' },
    likes_loading: { 'zh-CN': '正在加载...', 'zh-TW': '正在載入...', en: 'Loading...', ja: '読み込み中...', ko: '불러오는 중...', es: 'Cargando...' },
    likes_open_hist: { 'zh-CN': '在历史中打开', 'zh-TW': '在歷史中開啟', en: 'Open in History', ja: '履歴で開く', ko: '기록에서 열기', es: 'Abrir en Historial' },
    likes_empty: { 'zh-CN': '暂无喜欢的内容', 'zh-TW': '尚無喜歡的內容', en: 'No liked posts yet', ja: 'いいねしたポストはありません', ko: '마음에 들어요 표시한 게시물이 없습니다', es: 'Aún no hay publicaciones con Me gusta' },
    likes_end: { 'zh-CN': '已显示全部', 'zh-TW': '已顯示全部', en: 'End of list', ja: 'すべて表示しました', ko: '모두 표시됨', es: 'Fin de la lista' },
    likes_load_more: { 'zh-CN': '加载更多', 'zh-TW': '載入更多', en: 'Load more', ja: 'もっと読み込む', ko: '더 불러오기', es: 'Cargar más' },
    likes_reposted_by: { 'zh-CN': '{name} 已转帖', 'zh-TW': '{name} 已轉發', en: '{name} reposted', ja: '{name} さんがリポスト', ko: '{name}님이 재게시함', es: '{name} reposteó' },
    likes_replying_to: { 'zh-CN': '回复 ', 'zh-TW': '回覆 ', en: 'Replying to ', ja: '返信先: ', ko: '답글 대상: ', es: 'En respuesta a ' },
    likes_view_replies: { 'zh-CN': '查看回复', 'zh-TW': '查看回覆', en: 'View replies', ja: '返信を表示', ko: '답글 보기', es: 'Ver respuestas' },
    likes_view_post: { 'zh-CN': '查看帖子详情', 'zh-TW': '查看貼文詳情', en: 'View post details', ja: 'ポストの詳細を見る', ko: '게시물 상세 보기', es: 'Ver publicación' },
    likes_prev_img: { 'zh-CN': '上一张', 'zh-TW': '上一張', en: 'Previous', ja: '前へ', ko: '이전', es: 'Anterior' },
    likes_next_img: { 'zh-CN': '下一张', 'zh-TW': '下一張', en: 'Next', ja: '次へ', ko: '다음', es: 'Siguiente' },
    likes_close_preview: { 'zh-CN': '关闭预览', 'zh-TW': '關閉預覽', en: 'Close preview', ja: 'プレビューを閉じる', ko: '미리보기 닫기', es: 'Cerrar vista previa' },
    vp_play_pause: { 'zh-CN': '播放 / 暂停', 'zh-TW': '播放 / 暫停', en: 'Play / Pause', ja: '再生 / 一時停止', ko: '재생 / 일시정지', es: 'Reproducir / Pausar' },
    vp_play: { 'zh-CN': '播放', 'zh-TW': '播放', en: 'Play', ja: '再生', ko: '재생', es: 'Reproducir' },
    vp_pause: { 'zh-CN': '暂停', 'zh-TW': '暫停', en: 'Pause', ja: '一時停止', ko: '일시정지', es: 'Pausar' },
    vp_volume: { 'zh-CN': '音量', 'zh-TW': '音量', en: 'Volume', ja: '音量', ko: '볼륨', es: 'Volumen' },
    vp_volume_pct: { 'zh-CN': '音量 {pct}%', 'zh-TW': '音量 {pct}%', en: 'Volume {pct}%', ja: '音量 {pct}%', ko: '볼륨 {pct}%', es: 'Volumen {pct}%' },
    vp_mute_toggle: { 'zh-CN': '静音 / 取消静音', 'zh-TW': '靜音 / 取消靜音', en: 'Mute / Unmute', ja: 'ミュート切替', ko: '음소거 / 해제', es: 'Silenciar / Activar sonido' },
    vp_unmute: { 'zh-CN': '取消静音', 'zh-TW': '取消靜音', en: 'Unmute', ja: 'ミュート解除', ko: '음소거 해제', es: 'Activar sonido' },
    vp_mute_pct: { 'zh-CN': '静音（当前 {pct}%）', 'zh-TW': '靜音（目前 {pct}%）', en: 'Mute ({pct}%)', ja: 'ミュート（現在 {pct}%）', ko: '음소거 (현재 {pct}%)', es: 'Silenciar ({pct}%)' },
    vp_autoplay_blocked: { 'zh-CN': '浏览器拦截了带声自动播放，点击恢复声音', 'zh-TW': '瀏覽器攔截了有聲自動播放，點擊恢復聲音', en: 'Browser blocked autoplay with audio — click to unmute', ja: '音声付き自動再生がブロックされました。クリックで解除', ko: '브라우저가 소리 자동 재생을 차단했습니다. 클릭하여 해제', es: 'El navegador bloqueó el audio automático — haz clic para activar' },
    vp_settings: { 'zh-CN': '播放设置', 'zh-TW': '播放設定', en: 'Playback settings', ja: '再生設定', ko: '재생 설정', es: 'Ajustes de reproducción' },
    vp_speed: { 'zh-CN': '播放速度', 'zh-TW': '播放速度', en: 'Playback speed', ja: '再生速度', ko: '재생 속도', es: 'Velocidad' },
    vp_speed_x: { 'zh-CN': '播放速度（{rate}x）', 'zh-TW': '播放速度（{rate}x）', en: 'Playback speed ({rate}x)', ja: '再生速度（{rate}x）', ko: '재생 속도 ({rate}x)', es: 'Velocidad ({rate}x)' },
    vp_normal: { 'zh-CN': '正常', 'zh-TW': '正常', en: 'Normal', ja: '標準', ko: '보통', es: 'Normal' },
    vp_pip: { 'zh-CN': '画中画', 'zh-TW': '子母畫面', en: 'Picture-in-Picture', ja: 'ピクチャーインピクチャー', ko: 'PIP 모드', es: 'Imagen en imagen' },
    vp_fs: { 'zh-CN': '全屏', 'zh-TW': '全螢幕', en: 'Fullscreen', ja: '全画面', ko: '전체 화면', es: 'Pantalla completa' },
    vp_exit_fs: { 'zh-CN': '退出全屏', 'zh-TW': '退出全螢幕', en: 'Exit fullscreen', ja: '全画面を終了', ko: '전체 화면 종료', es: 'Salir de pantalla completa' },
    // Relative time & misc errors
    time_just_now: { 'zh-CN': '刚刚', 'zh-TW': '剛剛', en: 'Just now', ja: 'たった今', ko: '방금 전', es: 'Ahora' },
    time_min_ago: { 'zh-CN': '{n} 分钟前', 'zh-TW': '{n} 分鐘前', en: '{n}m ago', ja: '{n} 分前', ko: '{n}분 전', es: 'hace {n} min' },
    time_hr_ago: { 'zh-CN': '{n} 小时前', 'zh-TW': '{n} 小時前', en: '{n}h ago', ja: '{n} 時間前', ko: '{n}시간 전', es: 'hace {n} h' },
    err_acct_switched: { 'zh-CN': '当前登录账号已切换，已取消该请求', 'zh-TW': '目前登入帳號已切換，已取消該請求', en: 'Active account switched; request canceled', ja: 'アカウントが切り替わったためリクエストを中止しました', ko: '계정이 전환되어 요청을 취소했습니다', es: 'Cuenta cambiada; solicitud cancelada' },
    err_no_ct0: { 'zh-CN': '未检测到登录凭证 (ct0)', 'zh-TW': '未偵測到登入憑證 (ct0)', en: 'Login token (ct0) not found', ja: 'ログイン認証 (ct0) が見つかりません', ko: '로그인 토큰(ct0)을 찾을 수 없습니다', es: 'No se encontró token de sesión (ct0)' },
    err_timeout: { 'zh-CN': '请求超时', 'zh-TW': '請求逾時', en: 'Request timed out', ja: 'リクエストがタイムアウトしました', ko: '요청 시간 초과', es: 'Tiempo de espera agotado' },
    err_req_failed: { 'zh-CN': '请求失败', 'zh-TW': '請求失敗', en: 'Request failed', ja: 'リクエスト失敗', ko: '요청 실패', es: 'Solicitud fallida' },
    rl_err_triggered: { 'zh-CN': '触发频率限制', 'zh-TW': '觸發頻率限制', en: 'Rate limit triggered', ja: 'レート制限が発生しました', ko: '속도 제한 발생', es: 'Límite de frecuencia alcanzado' },
    rl_hard_lock_paused: { 'zh-CN': '账号触发安全验证，已暂停', 'zh-TW': '帳號觸發安全驗證，已暫停', en: 'Security check required; paused', ja: 'セキュリティ確認が必要なため一時停止', ko: '보안 인증 필요로 일시정지됨', es: 'Verificación de seguridad requerida; en pausa' },
    rl_paused_suffix: { 'zh-CN': '{msg}，已暂停', 'zh-TW': '{msg}，已暫停', en: '{msg} (paused)', ja: '{msg}（一時停止）', ko: '{msg} (일시정지)', es: '{msg} (en pausa)' },
    rl_attempts_paused: { 'zh-CN': '重试 {n} 次仍受限，已暂停', 'zh-TW': '重試 {n} 次仍受限，已暫停', en: 'Still rate-limited after {n} attempts (paused)', ja: '{n} 回再試行後も制限中のため一時停止', ko: '{n}회 재시도 후에도 제한되어 일시정지됨', es: 'Aún limitado tras {n} intentos (en pausa)' },
    rl_retry_failed: { 'zh-CN': '重试失败', 'zh-TW': '重試失敗', en: 'Retry failed', ja: '再試行に失敗', ko: '재시도 실패', es: 'Reintento fallido' },
    sync_hard_lock_toast: { 'zh-CN': '账号需要安全验证，同步已暂停', 'zh-TW': '帳號需要安全驗證，同步已暫停', en: 'Security check required; sync paused', ja: 'セキュリティ確認が必要なため同期を一時停止', ko: '보안 인증 필요로 동기화 일시정지', es: 'Verificación de seguridad requerida; sincronización en pausa' },
    sync_rl_paused_toast: { 'zh-CN': '触发频率限制，同步已暂停', 'zh-TW': '觸發頻率限制，同步已暫停', en: 'Rate-limited; sync paused', ja: 'レート制限のため同期を一時停止', ko: '속도 제한으로 동기화 일시정지', es: 'Límite de frecuencia; sincronización en pausa' },
    rl_auto_retry_later: { 'zh-CN': '受频率限制，约 {cd} 后自动重试', 'zh-TW': '受頻率限制，約 {cd} 後自動重試', en: 'Rate-limited; auto-retrying in ~{cd}', ja: 'レート制限中、約 {cd} 後に自動再試行', ko: '속도 제한 중, 약 {cd} 후 자동 재시도', es: 'Limitado; reintento automático en ~{cd}' },
    follow_err_no_container: { 'zh-CN': '未找到列表容器，请关闭搜索后手动下拉加载', 'zh-TW': '找不到清單容器，請關閉搜尋後手動下拉載入', en: 'List container not found; close search and scroll manually', ja: 'リスト領域が見つかりません。検索を閉じて手動でスクロールしてください', ko: '목록 컨테이너를 찾지 못했습니다. 검색을 닫고 수동으로 스크롤하세요', es: 'No se encontró la lista; cierra la búsqueda y desplázate manualmente' },
    follow_wait_cd_label: { 'zh-CN': '等待频率冷却', 'zh-TW': '等待頻率冷卻', en: 'Waiting for rate-limit cooldown', ja: 'レート制限のクールダウン待機中', ko: '속도 제한 쿨다운 대기 중', es: 'Esperando enfriamiento de límite' },
    follow_err_cd: { 'zh-CN': '当前账号翻页冷却中（剩余 {cd}）', 'zh-TW': '目前帳號翻頁冷卻中（剩餘 {cd}）', en: 'Pagination cooling down ({cd} left)', ja: 'ページ読み込みクールダウン中（残り {cd}）', ko: '목록 불러오기 쿨다운 중 ({cd} 남음)', es: 'Enfriamiento de paginación ({cd} restantes)' },
    follow_err_rl_stop: { 'zh-CN': '触发频率限制，已停止自动翻页，请稍后重试', 'zh-TW': '觸發頻率限制，已停止自動翻頁，請稍後重試', en: 'Rate-limited; auto-paging stopped, try again later', ja: 'レート制限のため自動読み込みを停止しました。後でお試しください', ko: '속도 제한으로 자동 페이지 넘김을 중단했습니다. 나중에 다시 시도하세요', es: 'Límite alcanzado; carga automática detenida, inténtalo más tarde' },
    follow_err_no_more: { 'zh-CN': '暂未加载到更多用户，可关闭搜索后下拉或稍后重试', 'zh-TW': '暫未載入到更多使用者，可關閉搜尋後下拉或稍後重試', en: 'No more users loaded yet; close search and scroll or retry later', ja: '追加ユーザーを読み込めませんでした。検索を閉じてスクロールするか後でお試しください', ko: '추가 사용자를 불러오지 못했습니다. 검색을 닫고 스크롤하거나 나중에 다시 시도하세요', es: 'No se cargaron más usuarios; cierra la búsqueda y desplázate o reintenta' },
    follow_err_stopping_prev: { 'zh-CN': '正在停止上一列表加载，请稍候再试', 'zh-TW': '正在停止上一個清單載入，請稍候再試', en: 'Stopping previous list load; please try again shortly', ja: '前のリスト読み込みを停止中です。少し待ってから再試行してください', ko: '이전 목록 로드를 중단하는 중입니다. 잠시 후 다시 시도하세요', es: 'Deteniendo la carga anterior; inténtalo en un momento' },
    follow_cd_resume: { 'zh-CN': '{reason}，{cd}后自动续载', 'zh-TW': '{reason}，{cd}後自動續載', en: '{reason}; auto-resuming in {cd}', ja: '{reason}、{cd}後に自動で再開します', ko: '{reason}, {cd} 후 자동 재개', es: '{reason}; reanudando automáticamente en {cd}' },
    follow_err_parse_vars: { 'zh-CN': '无法解析翻页参数', 'zh-TW': '無法解析翻頁參數', en: 'Unable to parse pagination parameters', ja: 'ページングパラメータを解析できません', ko: '페이지 매개변수를 분석할 수 없습니다', es: 'No se pudieron analizar los parámetros de paginación' },
    follow_err_hard_lock: { 'zh-CN': '账号需要安全验证，已暂停加载', 'zh-TW': '帳號需要安全驗證，已暫停載入', en: 'Security check required; loading paused', ja: 'セキュリティ確認が必要なため読み込みを一時停止しました', ko: '보안 인증 필요로 로드가 일시정지되었습니다', es: 'Verificación de seguridad requerida; carga en pausa' },
    follow_err_rl_retry: { 'zh-CN': '触发频率限制，请约 {cd} 后重试', 'zh-TW': '觸發頻率限制，請約 {cd} 後重試', en: 'Rate-limited; please retry in ~{cd}', ja: 'レート制限中です。約 {cd} 後に再試行してください', ko: '속도 제한 중입니다. 약 {cd} 후 다시 시도하세요', es: 'Límite alcanzado; reintenta en ~{cd}' },
    follow_err_offline: { 'zh-CN': '当前网络已断开，请检查网络后重试', 'zh-TW': '目前網路已中斷，請檢查網路後重試', en: 'Network is offline; check your connection and retry', ja: 'オフラインです。ネットワークを確認して再試行してください', ko: '네트워크가 오프라인입니다. 연결을 확인 후 다시 시도하세요', es: 'Sin conexión a internet; comprueba tu red y reintenta' },
    follow_err_http: { 'zh-CN': '加载失败 (HTTP {status})', 'zh-TW': '載入失敗 (HTTP {status})', en: 'Load failed (HTTP {status})', ja: '読み込み失敗 (HTTP {status})', ko: '로드 실패 (HTTP {status})', es: 'Error de carga (HTTP {status})' },
    follow_err_net: { 'zh-CN': '网络请求异常，请稍后重试', 'zh-TW': '網路請求異常，請稍後重試', en: 'Network error; please retry later', ja: 'ネットワークエラーが発生しました。後でお試しください', ko: '네트워크 오류가 발생했습니다. 나중에 다시 시도하세요', es: 'Error de red; inténtalo más tarde' },
    follow_search_input_aria: { 'zh-CN': '搜索当前列表用户名字、用户名或简介', 'zh-TW': '搜尋目前清單使用者名稱、帳號或簡介', en: 'Search users in this list by name, handle, or bio', ja: '現在のリスト内のユーザーを名前・ID・プロフィールで検索', ko: '현재 목록의 사용자 이름, 핸들 또는 자기소개 검색', es: 'Buscar usuarios en esta lista por nombre, usuario o biografía' },
    aria_hide_tbtn: { 'zh-CN': '屏蔽推文按钮：{label}', 'zh-TW': '隱藏貼文按鈕：{label}', en: 'Hide post button: {label}', ja: 'ポストボタンを非表示: {label}', ko: '게시물 버튼 숨기기: {label}', es: 'Ocultar botón de publicación: {label}' },
    aria_hide_left: { 'zh-CN': '屏蔽侧边栏：{label}', 'zh-TW': '隱藏側邊欄：{label}', en: 'Hide sidebar item: {label}', ja: 'サイドバー項目を非表示: {label}', ko: '사이드바 항목 숨기기: {label}', es: 'Ocultar elemento lateral: {label}' },
    aria_hide_right: { 'zh-CN': '屏蔽右侧栏：{label}', 'zh-TW': '隱藏右側欄：{label}', en: 'Hide right sidebar item: {label}', ja: '右サイドバー項目を非表示: {label}', ko: '오른쪽 사이드바 항목 숨기기: {label}', es: 'Ocultar elemento derecho: {label}' },
    likes_repost_btn: { 'zh-CN': '转帖', 'zh-TW': '轉發', en: 'Repost', ja: 'リポスト', ko: '재게시', es: 'Repostear' },
    likes_views_btn: { 'zh-CN': '浏览量', 'zh-TW': '查看次數', en: 'Views', ja: '表示回数', ko: '조회수', es: 'Visualizaciones' },
    likes_share_via: { 'zh-CN': '通过以下方式分享帖子…', 'zh-TW': '透過以下方式分享貼文…', en: 'Share post via…', ja: '他の方法でポストを共有…', ko: '다음으로 게시물 공유…', es: 'Compartir publicación vía…' },
    likes_open_new_tab: { 'zh-CN': '在新标签页打开帖子', 'zh-TW': '在新分頁開啟貼文', en: 'Open post in new tab', ja: '新しいタブでポストを開く', ko: '새 탭에서 게시물 열기', es: 'Abrir publicación en una nueva pestaña' },
    copied_tweet_link: { 'zh-CN': '已复制推文链接', 'zh-TW': '已複製貼文連結', en: 'Post link copied', ja: 'ポストリンクをコピーしました', ko: '게시물 링크를 복사했습니다', es: 'Enlace de publicación copiado' },
    media_probe_429: { 'zh-CN': '主页媒体探测触发 429', 'zh-TW': '個人檔案媒體偵測觸發 429', en: 'Profile media probe hit 429', ja: 'プロフィールメディア検出で429が発生', ko: '프로필 미디어 감지에서 429 발생', es: 'Detección de medios recibió 429' },
  });

  function t(key, vars) {
    const locale = getActiveLocale();
    const entry = I18N_MESSAGES[key];
    let str = key;
    if (entry) {
      if (Object.prototype.hasOwnProperty.call(entry, locale)) str = entry[locale];
      else if (Object.prototype.hasOwnProperty.call(entry, 'en')) str = entry.en;
      else if (Object.prototype.hasOwnProperty.call(entry, 'zh-CN')) str = entry['zh-CN'];
    }
    if (vars && typeof vars === 'object') {
      str = str.replace(/\{([A-Za-z0-9_]+)\}/g, (m, k) =>
        Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m
      );
    }
    return str;
  }

  function getSidebarFallbackLabel(key) {
    const ik = `side_${key}`;
    if (Object.prototype.hasOwnProperty.call(I18N_MESSAGES, ik)) return t(ik);
    return SIDEBAR_FALLBACK_LABELS[key] || key;
  }

  function getRightSidebarFallbackLabel(key) {
    const ik = `rside_${key}`;
    if (Object.prototype.hasOwnProperty.call(I18N_MESSAGES, ik)) return t(ik);
    return RIGHT_SIDEBAR_FALLBACK_LABELS[key] || key;
  }

  function getTweetButtonFallbackLabel(key) {
    const ik = `tbtn_${key}`;
    if (Object.prototype.hasOwnProperty.call(I18N_MESSAGES, ik)) return t(ik);
    return TWEET_BUTTON_FALLBACK_LABELS[key] || key;
  }

  function getRateLimitCategoryLabel(cat) {
    const ik = `rlcat_${cat}`;
    if (Object.prototype.hasOwnProperty.call(I18N_MESSAGES, ik)) return t(ik);
    return RATE_LIMIT_CATEGORY_LABELS[cat] || cat;
  }

  function onUiLanguageChanged() {
    cachedActiveLocale = getActiveLocale();
    // Refresh left nav & mobile drawer entry labels
    const navBtn = document.getElementById('xenh-nav-entry');
    if (navBtn) {
      navBtn.setAttribute('aria-label', t('nav_entry_open_aria'));
      const sp = navBtn.querySelector('.xenh-nav-label');
      if (sp) sp.textContent = t('nav_entry');
      if (navBtn.hasAttribute('data-xenh-tip')) navBtn.setAttribute('data-xenh-tip', t('nav_entry'));
    }
    const drawerBtn = document.getElementById('xenh-drawer-entry');
    if (drawerBtn) {
      drawerBtn.setAttribute('aria-label', t('nav_entry_open_aria'));
      const sp = drawerBtn.querySelector('span');
      if (sp) sp.textContent = t('nav_entry');
    }
    // Refresh copy/download/block button tooltips on existing tweets
    document.querySelectorAll('.xenh-copy-btn').forEach((b) => {
      if (!b.classList.contains('xenh-copied')) {
        b.setAttribute('aria-label', t('copy_link'));
        b.setAttribute('data-xenh-tip', t('copy_link'));
      }
    });
    state.downloadedMediaEpoch++;
    // Rebuild follow filter bar & search overlay so placeholders/labels switch immediately
    removeFollowFilterUI();
    state.lastFollowSearchRenderSig = '';
    if (typeof followSearchFastCache === 'object' && followSearchFastCache) {
      followSearchFastCache.sig = '';
    }
    // Rebuild inline Likes feed if mounted
    const likesFeed = document.getElementById('xenh-profile-likes-feed');
    const likesList = likesFeed && likesFeed.querySelector('.xenh-plikes-list');
    if (likesList) {
      unloadInlineLikesVideosIn(likesList);
      likesList.replaceChildren();
    }
    // Rebuild open Control Panel chrome (header + tab sidebar + active content)
    const panelModal = document.getElementById('xenh-panel-modal');
    if (panelModal) {
      panelModal.setAttribute('aria-label', t('panel_title'));
      const h2 = panelModal.querySelector('.xenh-panel-title');
      if (h2) h2.textContent = t('panel_title');
      const closeBtn = panelModal.querySelector('.xenh-panel-close');
      if (closeBtn) {
        closeBtn.setAttribute('aria-label', t('close'));
        closeBtn.setAttribute('data-xenh-tip', t('close'));
      }
      panelModal.querySelectorAll('.xenh-tab-btn').forEach((btn) => {
        const tid = btn.dataset.tabId;
        const sp = btn.querySelector('span');
        if (tid && sp) sp.textContent = t(`tab_${tid}`);
      });
      renderPanelContent();
    }
    scheduleScan({ full: true });
  }

  // Register Tampermonkey menu command (using detected/saved locale)
  try {
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand(t('nav_entry'), () => openControlPanel());
    }
  } catch (_) {}

  // =========================================================================
  // 2. Network Interceptor (Full Follow List Fix + Live Bearer Capture)
  // =========================================================================
  const FOLLOW_LIST_GQL_RE =
    /\/(?:i\/api\/)?graphql\/[^/]+\/(Following|Followers|BlueVerifiedFollowers|FollowersYouKnow)\b/;
  const NATIVE_FOLLOW_WRITE_RE = /\/(?:i\/api\/)?1\.1\/friendships\/(create|destroy)\.json\b/i;
  const NATIVE_BLOCK_WRITE_RE = /\/(?:i\/api\/)?1\.1\/blocks\/(create|destroy)\.json\b/i;
  const VIDEO_M3U8_RE = /^https?:\/\/[^/]*video\.twimg\.com\/.*\.m3u8(?:\?|$)/i;
  const PROFILE_OBSERVE_GQL_RE =
    /\/(?:i\/api\/)?graphql\/([^/?]+)\/(UserByScreenName|UserByRestId|UserVideoTimeline|UserPhotoTimeline|UserLiveTimeline|UserOriginalsTimeline|UserTweets|UserRepliesTimeline|UserRepostsTimeline|UserMedia|Likes|FavoriteTweet|UnfavoriteTweet|CreateBookmark|DeleteBookmark)\b/;
  const MEDIA_OP_TO_KIND = Object.freeze({
    UserVideoTimeline: 'videos',
    UserPhotoTimeline: 'photos',
    UserLiveTimeline: 'live',
  });

  function isTimelineCursorEntry(entry) {
    if (!entry || typeof entry !== 'object') return false;
    const eid = String(entry.entryId || entry.entry_id || '');
    if (/^cursor-(top|bottom)-/i.test(eid)) return true;
    const c = entry.content;
    if (!c || typeof c !== 'object') return false;
    const cType = c.entryType || c.__typename || '';
    if (cType === 'TimelineTimelineCursor') return true;
    const curType = c.cursorType || c.cursor_type || '';
    return curType === 'Top' || curType === 'Bottom';
  }

  function extractTimelineFromGraphqlData(data) {
    if (!data || typeof data !== 'object') return null;
    const result =
      data?.data?.user?.result ||
      data?.data?.user_result_by_screen_name?.result ||
      data?.data?.user_result?.result ||
      null;
    if (!result || typeof result !== 'object') return null;
    if (result.__typename && result.__typename !== 'User') return null;
    if (result.timeline?.timeline?.instructions) return result.timeline.timeline;
    if (result.timeline_v2?.timeline?.instructions) return result.timeline_v2.timeline;
    for (const k of Object.keys(result)) {
      if (/timeline/i.test(k) && result[k]?.timeline?.instructions) {
        return result[k].timeline;
      }
    }
    return null;
  }

  function timelineHasRealContent(timeline) {
    if (!timeline || !Array.isArray(timeline.instructions)) return null;
    for (const instr of timeline.instructions) {
      if (!instr || typeof instr !== 'object') continue;
      const iType = instr.type || instr.__typename || '';
      if (iType === 'TimelinePinEntry' && instr.entry && !isTimelineCursorEntry(instr.entry)) {
        return true;
      }
      const modItems = instr.moduleItems || instr.module_items;
      if (Array.isArray(modItems) && modItems.length > 0) {
        return true;
      }
      if (Array.isArray(instr.entries)) {
        for (const entry of instr.entries) {
          if (!entry || isTimelineCursorEntry(entry)) continue;
          const c = entry.content;
          if (!c || typeof c !== 'object') continue;
          const cType = c.entryType || c.__typename || '';
          if (cType === 'TimelineTimelineModule') {
            if (Array.isArray(c.items) && c.items.length > 0) return true;
            continue;
          }
          const itemContent = c.itemContent || c.content;
          const icType = (itemContent && (itemContent.itemType || itemContent.__typename)) || '';
          if (icType === 'TimelineMessagePrompt' || icType === 'TimelinePrompt') continue;
          if (itemContent) {
            if (itemContent.tweet_results?.result?.__typename === 'TweetTombstone') continue;
            return true;
          }
          const eid = String(entry.entryId || entry.entry_id || '');
          if (
            /^(tweet|profile-grid|profile-photo|profile-video|profile-live|broadcast|live|video)-/i.test(
              eid
            )
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }

  function cacheProfileUserRecord(rec) {
    if (!rec || !rec.userId) return;
    const uid = String(rec.userId);
    const lowerHandle = String(rec.screenName || '').toLowerCase();
    const prev =
      state.profileUserById.get(uid) ||
      (lowerHandle ? state.profileUserByHandle.get(lowerHandle) : null) ||
      {};
    const merged = {
      userId: uid,
      screenName: rec.screenName || prev.screenName || '',
      mediaCount:
        typeof rec.mediaCount === 'number' && Number.isFinite(rec.mediaCount)
          ? rec.mediaCount
          : prev.mediaCount,
      statusesCount:
        typeof rec.statusesCount === 'number' && Number.isFinite(rec.statusesCount)
          ? rec.statusesCount
          : prev.statusesCount,
      protected:
        typeof rec.protected === 'boolean' ? rec.protected : Boolean(prev.protected),
      following:
        typeof rec.following === 'boolean' ? rec.following : Boolean(prev.following),
      blocking:
        typeof rec.blocking === 'boolean' ? rec.blocking : Boolean(prev.blocking),
      blockedBy:
        typeof rec.blockedBy === 'boolean' ? rec.blockedBy : Boolean(prev.blockedBy),
      ts: Date.now(),
    };
    state.profileUserById.delete(uid); // re-insert at tail so eviction is true LRU, not FIFO
    state.profileUserById.set(uid, merged);
    if (prev.screenName && merged.screenName && prev.screenName.toLowerCase() !== merged.screenName.toLowerCase()) {
      state.profileUserByHandle.delete(prev.screenName.toLowerCase());
    }
    if (merged.screenName) {
      const lh = merged.screenName.toLowerCase();
      state.profileUserByHandle.delete(lh);
      state.profileUserByHandle.set(lh, merged);
    }
    if (state.profileUserById.size > 120) {
      const oldestKey = state.profileUserById.keys().next().value;
      const oldestVal = state.profileUserById.get(oldestKey);
      state.profileUserById.delete(oldestKey);
      if (oldestVal && oldestVal.screenName) {
        state.profileUserByHandle.delete(oldestVal.screenName.toLowerCase());
      }
    }
  }

  function recordPassiveMediaAvailability(userId, screenName, kind, hasContent) {
    if (typeof hasContent !== 'boolean' || !kind) return;
    const uid = String(userId || '');
    const lowerHandle = String(screenName || '').toLowerCase();
    const resolvedUid =
      uid || (lowerHandle && state.profileUserByHandle.get(lowerHandle)?.userId) || '';
    const cacheKey = resolvedUid || (lowerHandle ? `handle:${lowerHandle}` : '');
    if (!cacheKey) return;
    let entry = state.profileMediaCache.get(cacheKey);
    if (!entry) {
      entry = {
        userId: resolvedUid,
        screenName: lowerHandle,
        ts: Date.now(),
        status: 'loading',
        results: { videos: 'unknown', photos: 'unknown', live: 'unknown' },
        inFlight: null,
        liveEnabled: true,
      };
    } else {
      state.profileMediaCache.delete(cacheKey);
    }
    state.profileMediaCache.set(cacheKey, entry);
    while (state.profileMediaCache.size > 100) {
      const oldestKey = state.profileMediaCache.keys().next().value;
      if (oldestKey === undefined) break;
      state.profileMediaCache.delete(oldestKey);
    }
    entry.results[kind] = hasContent ? 'has' : 'empty';
    entry.ts = Date.now();
    if (
      entry.results.videos !== 'unknown' &&
      entry.results.photos !== 'unknown' &&
      (entry.results.live !== 'unknown' || entry.liveEnabled === false)
    ) {
      entry.status = 'done';
    }
  }

  function observeProfileGqlOpen(url) {
    if (!url || typeof url !== 'string') return;
    const m = url.match(PROFILE_OBSERVE_GQL_RE);
    if (!m) return;
    const [, queryId, opName] = m;
    if (opName in MEDIA_OP_TO_KIND && queryId) {
      state.mediaQueryIds[opName] = queryId;
    }
    if (
      stateInitialized &&
      queryId &&
      (opName === 'Likes' ||
        opName === 'FavoriteTweet' ||
        opName === 'UnfavoriteTweet' ||
        opName === 'CreateBookmark' ||
        opName === 'DeleteBookmark')
    ) {
      state.likesActionQueryIds[opName] = queryId;
    }
    try {
      const u = new URL(url, location.origin);
      const gqlSplitIdx = u.pathname.indexOf('/graphql/');
      if (gqlSplitIdx >= 0) {
        state.capturedGqlBase = `${u.origin}${u.pathname.slice(0, gqlSplitIdx + '/graphql'.length)}`;
      }
      if (opName !== 'UserByScreenName' && opName !== 'UserByRestId') {
        const feats = u.searchParams.get('features');
        if (feats && feats.startsWith('{')) {
          state.capturedTimelineFeatures = feats;
        }
        const toggles = u.searchParams.get('fieldToggles');
        if (toggles && toggles.startsWith('{')) {
          state.capturedTimelineFieldToggles = toggles;
        }
        if (opName === 'Likes' && queryId && stateInitialized) {
          let sampleVars = null;
          try {
            const rawV = u.searchParams.get('variables');
            if (rawV && rawV.startsWith('{')) {
              const parsedV = JSON.parse(rawV);
              if (parsedV && typeof parsedV === 'object') {
                sampleVars = {};
                for (const [k, v] of Object.entries(parsedV)) {
                  if (k !== 'cursor' && k !== 'userId' && k !== 'count') sampleVars[k] = v;
                }
              }
            }
          } catch (_) {}
          const prev = state.likesGqlCache;
          const next = {
            opName: 'Likes',
            queryId,
            features: feats && feats.startsWith('{') ? feats : (prev && prev.features) || '',
            fieldToggles:
              toggles && toggles.startsWith('{') ? toggles : (prev && prev.fieldToggles) || '',
            sampleVars: sampleVars || (prev && prev.sampleVars) || null,
            ts: Date.now(),
          };
          state.likesGqlCache = next;
          if (!prev || prev.queryId !== next.queryId || prev.features !== next.features) {
            saveLikesGqlCache(next);
          }
        }
      }
    } catch (_) {}
  }

  function parseGqlUrlVars(url) {
    try {
      const u = new URL(url, location.origin);
      const varsRaw = u.searchParams.get('variables');
      if (varsRaw) {
        const vars = JSON.parse(varsRaw);
        if (vars && typeof vars === 'object') return vars;
      }
    } catch (_) {}
    return null;
  }

  function observeProfileGqlResponse(url, rawText) {
    if (!url || !rawText || typeof rawText !== 'string') return;
    const m = url.match(PROFILE_OBSERVE_GQL_RE);
    if (!m) return;
    const opName = m[2];
    // Only these ops are consumed below. Bail out BEFORE JSON.parse so that large
    // UserTweets / UserMedia / ... timeline payloads are not parsed a second time.
    const isUserOp = opName === 'UserByScreenName' || opName === 'UserByRestId';
    if (!isUserOp && !(opName in MEDIA_OP_TO_KIND)) return;
    const vars = isUserOp ? null : parseGqlUrlVars(url);
    if (!isUserOp && vars && vars.cursor) return;
    // Observation only (never mutates the response) — run it off X's synchronous
    // responseText read path.
    setTimeout(() => observeProfileGqlResponseNow(url, rawText, opName, vars), 0);
  }

  function observeProfileGqlResponseNow(url, rawText, opName, parsedVars) {
    try {
      const data = JSON.parse(rawText);
      if (opName === 'UserByScreenName' || opName === 'UserByRestId') {
        const res =
          data?.data?.user?.result ||
          data?.data?.user_result_by_screen_name?.result ||
          data?.data?.user_result?.result;
        if (!res || (res.__typename && res.__typename !== 'User')) return;
        const legacy = res.legacy || {};
        const core = res.core || {};
        const rel = res.relationship_perspectives || {};
        const priv = res.privacy || {};
        const userId = String(res.rest_id || legacy.id_str || '');
        const screenName = String(core.screen_name || legacy.screen_name || '');
        if (!userId) return;
        cacheProfileUserRecord({
          userId,
          screenName,
          mediaCount:
            typeof legacy.media_count === 'number'
              ? legacy.media_count
              : typeof res.media_count === 'number'
                ? res.media_count
                : undefined,
          statusesCount:
            typeof legacy.statuses_count === 'number' ? legacy.statuses_count : undefined,
          protected:
            typeof priv.protected === 'boolean'
              ? priv.protected
              : typeof legacy.protected === 'boolean'
                ? legacy.protected
                : undefined,
          following:
            typeof rel.following === 'boolean'
              ? rel.following
              : typeof legacy.following === 'boolean'
                ? legacy.following
                : undefined,
          blocking:
            typeof rel.blocking === 'boolean'
              ? rel.blocking
              : typeof legacy.blocking === 'boolean'
                ? legacy.blocking
                : undefined,
          blockedBy:
            typeof rel.blocked_by === 'boolean'
              ? rel.blocked_by
              : typeof legacy.blocked_by === 'boolean'
                ? legacy.blocked_by
                : undefined,
        });
        if (document.readyState !== 'loading') scheduleScan();
        return;
      }

      if (opName in MEDIA_OP_TO_KIND) {
        const vars = parsedVars !== undefined ? parsedVars : parseGqlUrlVars(url);
        if (vars && vars.cursor) return;
        const kind = MEDIA_OP_TO_KIND[opName];
        const timeline = extractTimelineFromGraphqlData(data);
        const hasContent = timelineHasRealContent(timeline);
        if (typeof hasContent === 'boolean') {
          const uid = vars && vars.userId ? String(vars.userId) : '';
          const screenName = vars && vars.screenName ? String(vars.screenName) : '';
          recordPassiveMediaAvailability(uid, screenName, kind, hasContent);
          if (document.readyState !== 'loading') scheduleScan();
        }
      }
    } catch (_) {}
  }

  function extractUserIdFromUrl(url) {
    try {
      const u = new URL(url, location.origin);
      const varsRaw = u.searchParams.get('variables');
      if (varsRaw) {
        const vars = JSON.parse(varsRaw);
        if (vars && vars.userId) return String(vars.userId);
      }
    } catch (_) {}
    return 'unknown';
  }

  function getFollowRouteIndexKey(routeHandle, op) {
    return `${String(routeHandle || '').toLowerCase()}:${String(op || '')}`;
  }

  function getOrCreateFollowUserMap(routeIndexKey) {
    let map = state.followUsersByRoute.get(routeIndexKey);
    if (!map) {
      map = new Map();
      state.followUsersByRoute.set(routeIndexKey, map);
      if (state.followUsersByRoute.size > 16) {
        const oldestKey = state.followUsersByRoute.keys().next().value;
        if (oldestKey && oldestKey !== routeIndexKey) {
          state.followUsersByRoute.delete(oldestKey);
          state.followRouteMeta.delete(oldestKey);
        }
      }
    }
    return map;
  }

  function extractFollowUserFromGraphqlEntry(entry, self) {
    const rawResult =
      entry?.content?.itemContent?.user_results?.result ||
      entry?.content?.itemContent?.user_result?.result ||
      null;
    if (!rawResult || typeof rawResult !== 'object') return null;
    const u =
      rawResult.__typename === 'UserWithVisibilityResults' && rawResult.user
        ? rawResult.user
        : rawResult;
    if (!u || typeof u !== 'object') return null;
    if (u.__typename && u.__typename !== 'User') return null;

    const legacy = u.legacy && typeof u.legacy === 'object' ? u.legacy : {};
    const core = u.core && typeof u.core === 'object' ? u.core : {};
    const rel =
      u.relationship_perspectives && typeof u.relationship_perspectives === 'object'
        ? u.relationship_perspectives
        : {};
    const privacy = u.privacy && typeof u.privacy === 'object' ? u.privacy : {};

    const uid = String(u.rest_id || u.id_str || '').trim();
    const screenName = String(core.screen_name || legacy.screen_name || '').trim();
    const name = String(core.name || legacy.name || '').trim();
    if (!uid && !screenName && !name) return null;

    const avatar = String(
      (u.avatar && u.avatar.image_url) || legacy.profile_image_url_https || ''
    ).trim();
    const bio = String(
      (u.profile_bio && u.profile_bio.description) || legacy.description || ''
    ).trim();

    const following =
      typeof rel.following === 'boolean' ? rel.following : Boolean(legacy.following);
    const followedBy =
      typeof rel.followed_by === 'boolean' ? rel.followed_by : Boolean(legacy.followed_by);
    const pending = Boolean(legacy.follow_request_sent || u.follow_request_sent);
    const isProtected =
      typeof privacy.protected === 'boolean' ? privacy.protected : Boolean(legacy.protected);
    const verified = Boolean(u.is_blue_verified || legacy.verified);

    let isSelf = false;
    try {
      const myUid = self ? self.uid : getLoggedInUserId();
      const myHandle = self ? self.handle : getLoggedInHandle();
      if (myUid && uid && uid === myUid) isSelf = true;
      else if (myHandle && screenName && screenName.toLowerCase() === myHandle) isSelf = true;
    } catch (_) {}

    return {
      uid,
      name,
      screenName,
      avatar,
      bio,
      following,
      followedBy,
      pending,
      isProtected,
      verified,
      isSelf,
      fromApi: true,
    };
  }

  function upsertFollowUserRecord(userMap, incoming, fromApi) {
    if (!userMap || !incoming) return;
    const uid = String(incoming.uid || '').trim();
    const screenName = String(incoming.screenName || '').trim();
    const handleLower = screenName.toLowerCase();
    const name = String(incoming.name || '').trim();
    if (!uid && !handleLower && !name) return;

    const handleKey = handleLower ? `@${handleLower}` : '';
    let key = uid || handleKey || `name:${name.toLowerCase()}`;
    if (!userMap._handleIndex) userMap._handleIndex = new Map();
    let existing = userMap.get(key) || null;

    if (!existing && uid && handleKey && userMap.has(handleKey)) {
      existing = userMap.get(handleKey);
      userMap.delete(handleKey);
      userMap._ver = (userMap._ver || 0) + 1;
      userMap._orderVer = (userMap._orderVer || 0) + 1;
    } else if (!existing && !uid && handleLower) {
      const indexedKey = userMap._handleIndex.get(handleLower);
      if (indexedKey && userMap.has(indexedKey)) {
        key = indexedKey;
        existing = userMap.get(indexedKey);
      }
    }

    const override = uid ? state.followStatusOverrides.get(uid) : null;
    if (!existing) {
      const nextOrder = typeof userMap._nextOrder === 'number' ? userMap._nextOrder : 0;
      userMap._nextOrder = nextOrder + 1;
      userMap._ver = (userMap._ver || 0) + 1;
      userMap._orderVer = (userMap._orderVer || 0) + 1;
      const finalName = name || screenName;
      const initialBio = String(incoming.bio || '');
      userMap.set(key, {
        uid,
        name: finalName,
        screenName,
        _nameLower: finalName.toLowerCase(),
        _handleLower: handleLower,
        _bioLower: initialBio.toLowerCase(),
        avatar: incoming.avatar || '',
        bio: initialBio,
        following: override ? Boolean(override.following) : Boolean(incoming.following),
        followedBy: Boolean(incoming.followedBy),
        pending: override ? Boolean(override.pending) : Boolean(incoming.pending),
        isProtected: Boolean(incoming.isProtected),
        verified: Boolean(incoming.verified),
        isSelf: Boolean(incoming.isSelf),
        fromApi: Boolean(fromApi),
        _order: nextOrder,
      });
      if (handleLower) userMap._handleIndex.set(handleLower, key);
      return;
    }

    const prevUid = existing.uid;
    const prevScreenName = existing.screenName;
    const prevName = existing.name;
    const prevBio = existing.bio;
    const prevFollowing = existing.following;
    const prevPending = existing.pending;
    const prevFollowedBy = existing.followedBy;
    const prevIsSelf = existing.isSelf;

    if (fromApi) {
      existing.uid = uid || existing.uid;
      existing.name = name || existing.name || screenName;
      existing.screenName = screenName || existing.screenName;
      existing.avatar = incoming.avatar || existing.avatar;
      existing.bio = incoming.bio !== undefined ? incoming.bio : existing.bio;
      existing.following = override ? Boolean(override.following) : Boolean(incoming.following);
      existing.followedBy = Boolean(incoming.followedBy);
      existing.pending = override ? Boolean(override.pending) : Boolean(incoming.pending);
      existing.isProtected = Boolean(incoming.isProtected);
      existing.verified = Boolean(incoming.verified);
      existing.isSelf = Boolean(incoming.isSelf);
      existing.fromApi = true;
    } else {
      if (uid && !existing.uid) existing.uid = uid;
      if (name && (!existing.fromApi || !existing.name)) existing.name = name;
      if (screenName && (!existing.fromApi || !existing.screenName)) existing.screenName = screenName;
      if (incoming.avatar && !existing.avatar) existing.avatar = incoming.avatar;
      if (incoming.bio && !existing.bio) existing.bio = incoming.bio;
      if (override) {
        existing.following = Boolean(override.following);
        existing.pending = Boolean(override.pending);
      } else {
        if (typeof incoming.following === 'boolean') existing.following = incoming.following;
        if (typeof incoming.pending === 'boolean') existing.pending = incoming.pending;
      }
      if (typeof incoming.followedBy === 'boolean' && (incoming.followedBy || !existing.fromApi)) {
        existing.followedBy = incoming.followedBy;
      }
      if (typeof incoming.isSelf === 'boolean' && incoming.isSelf) existing.isSelf = true;
    }
    const nextHandleLower = String(existing.screenName || '').toLowerCase();
    existing._nameLower = String(existing.name || '').toLowerCase();
    existing._handleLower = nextHandleLower;
    existing._bioLower = String(existing.bio || '').toLowerCase();
    if (nextHandleLower) userMap._handleIndex.set(nextHandleLower, key);
    if (existing.uid !== prevUid || existing.screenName !== prevScreenName) {
      userMap._orderVer = (userMap._orderVer || 0) + 1;
    }
    if (
      existing.uid !== prevUid ||
      existing.screenName !== prevScreenName ||
      existing.name !== prevName ||
      existing.bio !== prevBio ||
      existing.following !== prevFollowing ||
      existing.pending !== prevPending ||
      existing.followedBy !== prevFollowedBy ||
      existing.isSelf !== prevIsSelf
    ) {
      userMap._ver = (userMap._ver || 0) + 1;
    }
    userMap.set(key, existing);
  }

  function analyzeFollowTimeline(data) {
    const userResult = data?.data?.user?.result;
    const timeline =
      userResult?.timeline?.timeline || userResult?.timeline_v2?.timeline || null;
    if (!timeline || !Array.isArray(timeline.instructions)) return null;

    const allEntries = [];
    for (const instr of timeline.instructions) {
      if (Array.isArray(instr.entries)) {
        for (const e of instr.entries) allEntries.push(e);
      }
    }
    const userEntries = [];
    let bottomEntry = null;
    for (const e of allEntries) {
      const eid = typeof e?.entryId === 'string' ? e.entryId : '';
      if (eid.startsWith('user-')) userEntries.push(e);
      else if (!bottomEntry && (e?.content?.cursorType === 'Bottom' || eid.startsWith('cursor-bottom-'))) {
        bottomEntry = e;
      }
    }
    const rawUsers = userEntries.length;
    const bottomCursor = String(bottomEntry?.content?.value || '');
    const hasValidNextCursor =
      rawUsers > 0 &&
      Boolean(bottomCursor) &&
      !bottomCursor.startsWith('0|') &&
      !bottomCursor.startsWith('-1|');
    return { timeline, userEntries, rawUsers, bottomCursor, hasValidNextCursor };
  }

  function indexFollowTimelineResponse(
    data,
    url,
    op,
    routeHandle,
    targetUid,
    isNextPage,
    unlockedFlag,
    preAnalyzed,
    reqHeaders
  ) {
    const analyzed = preAnalyzed || analyzeFollowTimeline(data);
    if (!analyzed) return null;
    const { timeline, userEntries, rawUsers, bottomCursor, hasValidNextCursor } = analyzed;

    // Resolve the logged-in identity once per response instead of once per user entry.
    const self = { uid: getLoggedInUserId(), handle: getLoggedInHandle() };
    const recs = [];
    for (const entry of userEntries) {
      const rec = extractFollowUserFromGraphqlEntry(entry, self);
      if (rec) recs.push(rec);
    }

    const routeIndexKey = getFollowRouteIndexKey(routeHandle, op);
    const prevMeta = state.followRouteMeta.get(routeIndexKey);
    // Guard against slow paginated responses arriving after navigating to another profile's list
    if (
      isNextPage &&
      prevMeta &&
      prevMeta.targetUid &&
      prevMeta.targetUid !== 'unknown' &&
      targetUid &&
      targetUid !== 'unknown' &&
      prevMeta.targetUid !== targetUid
    ) {
      return null;
    }
    const userMap = getOrCreateFollowUserMap(routeIndexKey);
    if (!isNextPage) {
      if (prevMeta && prevMeta.targetUid && targetUid && prevMeta.targetUid !== targetUid) {
        userMap.clear();
        if (userMap._handleIndex) userMap._handleIndex.clear();
        userMap._nextOrder = 0;
        userMap._ver = (userMap._ver || 0) + 1;
        userMap._orderVer = (userMap._orderVer || 0) + 1;
      } else if (recs.length > 0) {
        // Fresh page 1 response: rebuild cleanly so removed users don't linger
        userMap.clear();
        if (userMap._handleIndex) userMap._handleIndex.clear();
        userMap._nextOrder = 0;
        userMap._ver = (userMap._ver || 0) + 1;
        userMap._orderVer = (userMap._orderVer || 0) + 1;
      }
    }

    let indexedCount = 0;
    for (const rec of recs) {
      upsertFollowUserRecord(userMap, rec, true);
      indexedCount++;
    }

    const statKey = `${routeHandle}:${op}:${targetUid}`;
    const prev =
      !isNextPage || !state.apiStatsByOp.has(statKey)
        ? {
            pages: 0,
            rawUsers: 0,
            unlocked: false,
            reachedEnd: false,
            op,
            targetUid,
            routeHandle,
          }
        : state.apiStatsByOp.get(statKey);

    const nextStat = {
      pages: prev.pages + (rawUsers > 0 ? 1 : 0),
      rawUsers: prev.rawUsers + rawUsers,
      unlocked: prev.unlocked || Boolean(unlockedFlag),
      reachedEnd: !hasValidNextCursor,
      op,
      targetUid,
      routeHandle,
    };
    // Delete before re-insert so Map order always reflects most recently updated stat
    state.apiStatsByOp.delete(statKey);
    state.apiStatsByOp.set(statKey, nextStat);
    if (state.apiStatsByOp.size > 48) {
      state.apiStatsByOp.delete(state.apiStatsByOp.keys().next().value);
    }

    let urlPathname = '';
    try {
      urlPathname = new URL(url, location.origin).pathname;
    } catch (_) {}
    const txId =
      reqHeaders && typeof reqHeaders['x-client-transaction-id'] === 'string'
        ? reqHeaders['x-client-transaction-id']
        : '';
    const keepPrevTx =
      !txId && prevMeta && prevMeta.lastTxPath && prevMeta.lastTxPath === urlPathname;

    state.followRouteMeta.set(routeIndexKey, {
      lastUrl: url,
      op,
      routeHandle,
      targetUid,
      bottomCursor: hasValidNextCursor ? bottomCursor : '',
      hasValidNextCursor,
      reachedEnd: !hasValidNextCursor,
      pages: nextStat.pages,
      rawUsers: nextStat.rawUsers,
      lastTxId: txId || (keepPrevTx ? prevMeta.lastTxId || '' : ''),
      lastTxIdAt: txId ? Date.now() : keepPrevTx ? prevMeta.lastTxIdAt || 0 : 0,
      lastTxPath: txId ? urlPathname : keepPrevTx ? prevMeta.lastTxPath || '' : urlPathname,
    });

    return {
      timeline,
      rawUsers,
      indexedCount,
      bottomCursor,
      hasValidNextCursor,
      nextStat,
    };
  }

  function patchFollowListJson(url, rawText, routeHandleHint, reqHeaders) {
    if (!rawText || typeof rawText !== 'string') return rawText;
    if (!state.config.enableFullListFix && !state.config.enableFollowFilterBar) return rawText;
    const match = url.match(FOLLOW_LIST_GQL_RE);
    if (!match) return rawText;

    const op = match[1];
    const parsedVars = parseGqlUrlVars(url);
    const targetUid = parsedVars && parsedVars.userId ? String(parsedVars.userId) : 'unknown';
    const routeHandle = (
      routeHandleHint ||
      location.pathname.split('/')[1] ||
      ''
    ).toLowerCase();
    const isNextPage = Boolean(parsedVars && parsedVars.cursor);
    const headersSnap = reqHeaders ? { ...reqHeaders } : null;

    // If full-list unlocking is disabled, avoid parsing/indexing synchronously inside X's getter
    if (!state.config.enableFullListFix) {
      setTimeout(() => {
        try {
          const data = JSON.parse(rawText);
          indexFollowTimelineResponse(
            data,
            url,
            op,
            routeHandle,
            targetUid,
            isNextPage,
            false,
            null,
            headersSnap
          );
          scheduleFilterBarUpdate();
        } catch (_) {}
      }, 0);
      return rawText;
    }

    try {
      const data = JSON.parse(rawText);
      const analyzed = analyzeFollowTimeline(data);
      if (!analyzed) return rawText;
      const { timeline, hasValidNextCursor } = analyzed;

      const isBottomTerminate = (instr) => {
        const t = instr && (instr.type || instr.__typename);
        return t === 'TimelineTerminateTimeline' && instr?.direction === 'Bottom';
      };
      const hadBottomTerminate = timeline.instructions.some(isBottomTerminate);

      let modified = false;
      if (state.config.enableFullListFix && hadBottomTerminate && hasValidNextCursor) {
        timeline.instructions = timeline.instructions.filter((instr) => !isBottomTerminate(instr));
        modified = true;
        interceptorStats.followPatched++;
      }

      const outText = modified ? JSON.stringify(data) : rawText;
      // Defer user-record indexing off X's synchronous responseText getter
      setTimeout(() => {
        try {
          indexFollowTimelineResponse(
            data,
            url,
            op,
            routeHandle,
            targetUid,
            isNextPage,
            modified,
            analyzed,
            headersSnap
          );
          scheduleFilterBarUpdate();
        } catch (_) {}
      }, 0);

      return outText;
    } catch (_) {
      return rawText;
    }
  }

  function isHlsStreamCodecSupported(codecsStr) {
    if (!codecsStr) return true;
    try {
      const MS = typeof MediaSource !== 'undefined' ? MediaSource : rawWin && rawWin.MediaSource;
      if (!MS || typeof MS.isTypeSupported !== 'function') return true;
      const parts = codecsStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      for (const c of parts) {
        const mime = /^mp4a/i.test(c) ? `audio/mp4; codecs="${c}"` : `video/mp4; codecs="${c}"`;
        if (!MS.isTypeSupported(mime)) return false;
      }
      return true;
    } catch (_) {
      return true;
    }
  }

  function patchHlsMasterPlaylist(rawText) {
    if (!rawText || typeof rawText !== 'string') return rawText;
    if (!rawText.includes('#EXT-X-STREAM-INF:')) return rawText;

    const eol = rawText.includes('\r\n') ? '\r\n' : '\n';
    const lines = rawText.split(/\r?\n/);
    const headers = [];
    const mediaLines = [];
    const streams = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.startsWith('#EXT-X-STREAM-INF:')) {
        let j = i + 1;
        while (j < lines.length && (!lines[j].trim() || lines[j].startsWith('#'))) {
          j++;
        }
        const uriLine = j < lines.length ? lines[j] : '';
        if (uriLine) {
          const bwM = line.match(/BANDWIDTH=(\d+)/i);
          const avgBwM = line.match(/AVERAGE-BANDWIDTH=(\d+)/i);
          const resM = line.match(/RESOLUTION=(\d+)x(\d+)/i);
          const codecsM = line.match(/CODECS="([^"]+)"/i);
          const audioM = line.match(/AUDIO="([^"]+)"/i);
          streams.push({
            infLine: line,
            uriLine,
            bandwidth: bwM ? Number(bwM[1]) : 0,
            avgBandwidth: avgBwM ? Number(avgBwM[1]) : 0,
            pixels: resM ? Number(resM[1]) * Number(resM[2]) : 0,
            codecs: codecsM ? codecsM[1] : '',
            audioGroup: audioM ? audioM[1] : '',
          });
          i = j;
          continue;
        }
      }
      if (line.startsWith('#EXT-X-MEDIA:')) {
        mediaLines.push(line);
      } else if (line.trim() !== '') {
        headers.push(line);
      }
    }

    if (streams.length <= 1) return rawText;

    // Prefer the highest quality but KEEP adaptive bitrate: every playable variant stays in the
    // master playlist, re-ordered best-first so the player starts at (and favours) the top
    // rendition while still being able to step down on a weak network.
    const supported = streams.filter((s) => isHlsStreamCodecSupported(s.codecs));
    const candidates = supported.length > 0 ? supported : streams;
    candidates.sort(
      (a, b) =>
        b.bandwidth - a.bandwidth ||
        b.pixels - a.pixels ||
        b.avgBandwidth - a.avgBandwidth
    );
    const usedAudioGroups = new Set(candidates.map((s) => s.audioGroup).filter(Boolean));

    const keptMedia = mediaLines.filter((mLine) => {
      if (!usedAudioGroups.size) return true;
      if (!/TYPE=AUDIO/i.test(mLine)) return true;
      const gM = mLine.match(/GROUP-ID="([^"]+)"/i);
      return !gM || usedAudioGroups.has(gM[1]);
    });

    const variantLines = [];
    for (const s of candidates) variantLines.push(s.infLine, s.uriLine);
    const out = [...headers, ...keptMedia, ...variantLines].join(eol) + eol;
    if (out !== rawText) interceptorStats.m3u8Patched++;
    return out;
  }

  // Twitter image size names, smallest -> largest. Used so we never DOWNGRADE an image.
  const IMAGE_NAME_RANK = Object.freeze({
    tiny: 0,
    thumb: 1,
    '120x120': 1,
    '240x240': 2,
    small: 3,
    '360x360': 3,
    medium: 4,
    '900x900': 5,
    large: 6,
    '4096x4096': 7,
    orig: 8,
  });

  function getImageNameRank(name) {
    const r = IMAGE_NAME_RANK[String(name || '').toLowerCase()];
    return typeof r === 'number' ? r : -1;
  }

  function upgradeTwitterImageUrl(rawUrl, targetName = 'orig') {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    if (!rawUrl.includes('pbs.twimg.com/media/')) return null;
    try {
      const u = new URL(rawUrl, location.origin);
      if (u.hostname !== 'pbs.twimg.com' || !u.pathname.startsWith('/media/')) return null;

      // Legacy format: /media/ID.jpg:small -> /media/ID?format=jpg&name=orig
      const legacyMatch = u.pathname.match(/^(\/media\/[^.:/]+)\.([a-z0-9]+)(?::([a-z0-9_]+))?$/i);
      if (legacyMatch) {
        if (legacyMatch[3] && getImageNameRank(legacyMatch[3]) >= getImageNameRank(targetName)) {
          return null;
        }
        const ext = legacyMatch[2].toLowerCase() === 'jpeg' ? 'jpg' : legacyMatch[2].toLowerCase();
        const rebuilt = `https://pbs.twimg.com${legacyMatch[1]}?format=${ext}&name=${targetName}`;
        return rebuilt === rawUrl ? null : rebuilt;
      }

      const curName = (u.searchParams.get('name') || '').toLowerCase();
      if (curName === targetName) return null;
      if (curName && getImageNameRank(curName) >= getImageNameRank(targetName)) return null;
      u.searchParams.set('name', targetName);
      const next = u.toString();
      return next === rawUrl ? null : next;
    } catch (_) {
      return null;
    }
  }

  function getTwitterMediaKey(rawUrl) {
    const m = String(rawUrl || '').match(/pbs\.twimg\.com\/media\/([^.?:/]+)/i);
    return m ? m[1] : '';
  }

  // Display quality policy: full `orig` only where the user is actually looking at a single
  // image (lightbox / focal tweet on a status page). Timelines get `large` (≈2048px), which is
  // already sharper than any feed cell while costing a fraction of orig's bandwidth / decode.
  // NOTE: downloads ignore this policy and always fetch orig (see collectFiberMedia / download).
  function getDisplayImageTarget(img, targetHint) {
    if (targetHint === 'orig' || targetHint === 'large') return targetHint;
    if (img.closest('[role="dialog"]')) return 'orig';
    if (STATUS_PATH_RE.test(location.pathname)) {
      const article = img.closest('article[data-testid="tweet"]');
      if (article && isFocalTweetArticle(article)) return 'orig';
    }
    return 'large';
  }

  function upgradeImageElement(img, targetHint) {
    const curSrc = img.getAttribute('src') || '';
    if (!curSrc || !curSrc.includes('pbs.twimg.com/media/')) return;
    // Fast-path: already at maximum quality, avoid URL parsing and React fiber walks
    if (!img.hasAttribute('srcset')) {
      if (/[?&]name=orig(?:&|$)/i.test(curSrc)) return;
      if (targetHint === 'large' && /[?&]name=(?:large|4096x4096)(?:&|$)/i.test(curSrc)) return;
    }
    const failedKey = img.getAttribute('data-xenh-orig-failed');
    const mediaKey = getTwitterMediaKey(curSrc);
    let target = getDisplayImageTarget(img, targetHint);
    if (failedKey) {
      // Only honour the failure marker for the SAME image; React may recycle the <img>.
      if (failedKey === mediaKey) target = 'large';
      else img.removeAttribute('data-xenh-orig-failed');
    }
    const upgraded = upgradeTwitterImageUrl(curSrc, target);
    if (!upgraded) {
      if (img.hasAttribute('srcset')) img.removeAttribute('srcset');
      return;
    }
    if (!img.getAttribute('data-xenh-maxq-bound')) {
      img.setAttribute('data-xenh-maxq-bound', '1');
      img.addEventListener('error', () => {
        const failedSrc = img.getAttribute('src') || '';
        const key = getTwitterMediaKey(failedSrc);
        if (!key || img.getAttribute('data-xenh-orig-failed') === key) return;
        if (!/[?&]name=orig\b/i.test(failedSrc)) return;
        img.setAttribute('data-xenh-orig-failed', key);
        const fallback = failedSrc.replace(/([?&]name=)orig\b/i, '$1large');
        if (fallback !== failedSrc) img.setAttribute('src', fallback);
      });
    }
    if (img.hasAttribute('srcset')) img.removeAttribute('srcset');
    img.setAttribute('src', upgraded);
  }

  function upgradeBackgroundImageElement(div, targetHint) {
    const bg = div.style && div.style.backgroundImage;
    if (!bg || !bg.includes('pbs.twimg.com/media/')) return;
    if (/[?&]name=orig(?:&|['")]|$)/i.test(bg)) return;
    if (targetHint === 'large' && /[?&]name=(?:large|4096x4096)(?:&|['")]|$)/i.test(bg)) return;
    const m = bg.match(/url\((['"]?)(https?:\/\/pbs\.twimg\.com\/media\/[^'")]+)\1\)/i);
    if (!m) return;
    const upgraded = upgradeTwitterImageUrl(m[2], getDisplayImageTarget(div, targetHint));
    if (upgraded) div.style.backgroundImage = bg.replace(m[2], upgraded);
  }

  const MEDIA_IMG_SELECTOR = 'img[src*="pbs.twimg.com/media/"]';
  const MEDIA_BG_SELECTOR = '[data-testid="tweetPhoto"] div[style*="pbs.twimg.com/media/"]';

  // Upgrade media inside a subtree (an article, or the lightbox dialog).
  function upgradeMediaQualityIn(root, targetHint) {
    if (!state.config.forceMaxMediaQuality || !root || !root.querySelectorAll) return;
    for (const img of root.querySelectorAll(MEDIA_IMG_SELECTOR)) upgradeImageElement(img, targetHint);
    for (const div of root.querySelectorAll(MEDIA_BG_SELECTOR)) upgradeBackgroundImageElement(div, targetHint);
  }

  function upgradeVisibleMediaQuality() {
    if (!state.config.forceMaxMediaQuality) return;
    // Tweets are handled per-article from the incremental tweet pipeline; here we only need
    // the lightbox / media viewer dialogs, which live outside the timeline.
    for (const dialog of document.querySelectorAll('[role="dialog"]')) {
      for (const img of dialog.querySelectorAll(MEDIA_IMG_SELECTOR)) {
        upgradeImageElement(img, 'orig');
      }
      for (const div of dialog.querySelectorAll('div[style*="pbs.twimg.com/media/"]')) {
        upgradeBackgroundImageElement(div, 'orig');
      }
    }
  }

  const xhrMetaMap = new WeakMap();
  // Interceptor health counters, surfaced in the control panel so silent breakage (X switching
  // to fetch() or responseType='json') is noticeable instead of features just quietly dying.
  const interceptorStats = {
    installed: false,
    xhrOpened: 0,
    gqlTextResponses: 0,
    gqlNonTextResponses: 0,
    followPatched: 0,
    m3u8Patched: 0,
    bearerCaptured: 0,
    lastGqlAt: 0,
  };

  function extractTargetUserIdFromRequest(url, bodyText) {
    try {
      const u = new URL(url, location.origin);
      const qUid = u.searchParams.get('user_id');
      if (qUid && /^\d+$/.test(qUid.trim())) return qUid.trim();
    } catch (_) {}
    if (bodyText && typeof bodyText === 'string') {
      const trimmed = bodyText.trim();
      if (trimmed.startsWith('{')) {
        try {
          const obj = JSON.parse(trimmed);
          const jUid = String(obj.user_id || obj.userId || '').trim();
          if (/^\d+$/.test(jUid)) return jUid;
        } catch (_) {}
      } else {
        try {
          const sp = new URLSearchParams(trimmed);
          const bUid = (sp.get('user_id') || '').trim();
          if (/^\d+$/.test(bUid)) return bUid;
        } catch (_) {}
        const m = trimmed.match(/(?:^|&)user_id=(\d+)(?:&|$)/);
        if (m) return m[1];
      }
    }
    return '';
  }

  function handleNativeXhrLoadEnd(meta, status, getHeaderFn, rawText) {
    if (!stateInitialized || !meta || !meta.url) return;
    const accountUid = String(meta.accountUid || '').trim();
    if (!/^\d+$/.test(accountUid)) return;
    const accountHandle = String(meta.accountHandle || '').trim();

    let category = '';
    let action = '';
    const followM = meta.url.match(NATIVE_FOLLOW_WRITE_RE);
    const blockM = !followM ? meta.url.match(NATIVE_BLOCK_WRITE_RE) : null;
    if (followM) {
      category = 'follow';
      action = followM[1].toLowerCase();
    } else if (blockM) {
      category = 'block';
      action = blockM[1].toLowerCase();
    } else if (FOLLOW_LIST_GQL_RE.test(meta.url)) {
      category = 'follow_list';
    } else {
      return;
    }

    const targetUserId =
      category === 'follow' || category === 'block'
        ? extractTargetUserIdFromRequest(meta.url, meta.sendBody || '')
        : '';

    if (status >= 200 && status < 300) {
      resetAccountCooldownStrikes(accountUid, category);
      if (category === 'follow' || category === 'block') {
        state.followingCacheByUid.delete(accountUid);
        if (targetUserId) {
          cancelQueuedRetryItem(accountUid, category, targetUserId);
        }
      }
      return;
    }

    if (status < 400) return;

    const prevStrikes = Number(getAccountCooldown(accountUid, category)?.strikes) || 0;
    const cls = classifyRateLimitResponse(status, getHeaderFn, rawText, category, prevStrikes);

    if (cls.isHardLock) {
      pauseAllPendingForAccount(accountUid, cls.errorMsg);
      if (getLoggedInUserId() === accountUid) {
        showToast(t('rl_hard_lock_toast'));
      }
      return;
    }

    if (!cls.isRateLimit) return;

    const nextUntil = setAccountCooldown(accountUid, category, cls.retryAt, {
      handle: accountHandle,
      source: cls.source,
      reason: cls.errorMsg,
    });

    if ((category === 'follow' || category === 'block') && targetUserId && isRetryEnabledForCategory(category)) {
      enqueueRateLimitRetry({
        accountUid,
        accountHandle,
        category,
        action,
        targetUserId,
        reason: 'native',
        retryAt: nextUntil,
        lastError: cls.errorMsg,
        isDailyLimit: cls.isDailyLimit,
      });
    }
  }

  function installNetworkInterceptor() {
    // Only patch XMLHttpRequest (used by X web client for all follow-list GraphQL calls).
    // Uses Firefox/Zen Xray-safe exportFunction + rawWin.Object.defineProperty + WeakMap
    // and intentionally avoids patching fetch/history to never break Firefox/Gecko boot.
    try {
      const XHR = rawWin && rawWin.XMLHttpRequest;
      const XHRProto = XHR && XHR.prototype;
      if (!XHRProto) return;

      const origOpen = XHRProto.open;
      const origSend = XHRProto.send;
      const origSetRequestHeader = XHRProto.setRequestHeader;
      const origRespTextDesc = rawWin.Object.getOwnPropertyDescriptor(XHRProto, 'responseText');
      const origRespDesc = rawWin.Object.getOwnPropertyDescriptor(XHRProto, 'response');

      if (typeof origOpen === 'function') {
        const openWrapper = function (method, url, async, user, password) {
          try {
            const key = this && this.wrappedJSObject ? this.wrappedJSObject : this;
            const urlStr = typeof url === 'string' ? url : String(url || '');
            interceptorStats.xhrOpened++;
            if (key && typeof key === 'object') {
              // If an in-flight XHR is reused via open(), release any prior follow-list inFlight counter
              const prevMeta = xhrMetaMap.get(key);
              if (prevMeta && prevMeta.inFlightFollowKey) {
                const prevRec = state.followNativeXhrState.get(prevMeta.inFlightFollowKey);
                if (prevRec) prevRec.inFlight = Math.max(0, prevRec.inFlight - 1);
                prevMeta.inFlightFollowKey = '';
              }
              // Fast substring gate so unrelated XHRs (analytics, images, video segments) pay near-zero cost
              const hasGql = urlStr.includes('/graphql/');
              const hasV11 = !hasGql && urlStr.includes('/1.1/');
              const hasM3u8 = !hasGql && !hasV11 && urlStr.includes('.m3u8');
              let kind = '';
              if (hasGql) {
                if (FOLLOW_LIST_GQL_RE.test(urlStr)) kind = 'follow_list';
                else if (PROFILE_OBSERVE_GQL_RE.test(urlStr)) kind = 'profile_gql';
                else kind = 'other_gql';
              } else if (hasV11) {
                if (NATIVE_FOLLOW_WRITE_RE.test(urlStr)) kind = 'follow_write';
                else if (NATIVE_BLOCK_WRITE_RE.test(urlStr)) kind = 'block_write';
              } else if (hasM3u8 && VIDEO_M3U8_RE.test(urlStr)) {
                kind = 'm3u8';
              }
              if (kind) {
                let openRouteHandle = '';
                if (kind === 'follow_list') {
                  try {
                    openRouteHandle = (location.pathname.split('/')[1] || '').toLowerCase();
                  } catch (_) {}
                }
                xhrMetaMap.set(key, {
                  url: urlStr,
                  kind,
                  method: typeof method === 'string' ? method.toUpperCase() : 'GET',
                  routeHandle: openRouteHandle,
                  reqHeaders: kind === 'follow_list' ? {} : null,
                  sendBody: '',
                  accountUid: '',
                  accountHandle: '',
                  inFlightFollowKey: '',
                  loadEndBound: false,
                  cachedRaw: undefined,
                  cachedOut: undefined,
                  observed: false,
                });
                if (kind === 'profile_gql') observeProfileGqlOpen(urlStr);
              } else if (prevMeta) {
                xhrMetaMap.delete(key);
              }
            }
          } catch (_) {}
          switch (arguments.length) {
            case 0:
              return origOpen.call(this);
            case 1:
              return origOpen.call(this, method);
            case 2:
              return origOpen.call(this, method, url);
            case 3:
              return origOpen.call(this, method, url, async);
            case 4:
              return origOpen.call(this, method, url, async, user);
            default:
              return origOpen.call(this, method, url, async, user, password);
          }
        };
        if (hasExportFunction) {
          exportFunction(openWrapper, XHRProto, { defineAs: 'open' });
        } else {
          XHRProto.open = openWrapper;
        }
      }

      if (typeof origSend === 'function') {
        const sendWrapper = function (body) {
          let trackedMeta = null;
          try {
            const key = this && this.wrappedJSObject ? this.wrappedJSObject : this;
            const meta = key ? xhrMetaMap.get(key) : null;
            if (
              meta &&
              (meta.kind === 'follow_write' ||
                meta.kind === 'block_write' ||
                meta.kind === 'follow_list')
            ) {
              // Snapshot the active account UID at request-dispatch time for strict isolation
              meta.accountUid = getLoggedInUserId();
              meta.accountHandle = getLoggedInHandle();
              let bodyStr = '';
              try {
                if (typeof body === 'string') {
                  bodyStr = body;
                } else if (body && typeof body.get === 'function') {
                  const fdUid = body.get('user_id');
                  if (fdUid) bodyStr = `user_id=${encodeURIComponent(String(fdUid))}`;
                } else if (body && typeof body.toString === 'function') {
                  const s = String(body);
                  if (s && s !== '[object Object]') bodyStr = s;
                }
              } catch (_) {}
              meta.sendBody = bodyStr;
              let followIdxKey = '';
              if (meta.kind === 'follow_list') {
                const followMatch = meta.url.match(FOLLOW_LIST_GQL_RE);
                if (followMatch) {
                  const fOp = followMatch[1];
                  const fHandle = (
                    meta.routeHandle ||
                    (location.pathname.split('/')[1] || '')
                  ).toLowerCase();
                  followIdxKey = getFollowRouteIndexKey(fHandle, fOp);
                  let fRec = state.followNativeXhrState.get(followIdxKey);
                  if (!fRec) {
                    fRec = { inFlight: 0, seq: 0, lastStatus: 0, lastAt: 0 };
                    state.followNativeXhrState.set(followIdxKey, fRec);
                    if (state.followNativeXhrState.size > 48) {
                      state.followNativeXhrState.delete(state.followNativeXhrState.keys().next().value);
                    }
                  }
                  fRec.inFlight++;
                  meta.inFlightFollowKey = followIdxKey;
                  trackedMeta = meta;
                }
              }
              if (!meta.loadEndBound && typeof this.addEventListener === 'function') {
                meta.loadEndBound = true;
                let loadEndHandled = false;
                const onLoadEnd = exportToPage(() => {
                  if (loadEndHandled) return;
                  loadEndHandled = true;
                  try {
                    if (meta.inFlightFollowKey) {
                      const fRec = state.followNativeXhrState.get(meta.inFlightFollowKey);
                      meta.inFlightFollowKey = '';
                      if (fRec) {
                        fRec.inFlight = Math.max(0, fRec.inFlight - 1);
                        fRec.seq++;
                        fRec.lastStatus = Number(this.status) || 0;
                        fRec.lastAt = Date.now();
                      }
                    }
                    if (key && xhrMetaMap.get(key) !== meta) return;
                    const status = Number(this.status) || 0;
                    let rawText = '';
                    if (status >= 400 && (!this.responseType || this.responseType === 'text')) {
                      try {
                        rawText = typeof this.responseText === 'string' ? this.responseText : '';
                      } catch (_) {}
                    }
                    // Snapshot rate-limit headers synchronously before XHR can be reused
                    let hdrReset = '';
                    let hdrRetryAfter = '';
                    try {
                      hdrReset = this.getResponseHeader('x-rate-limit-reset') || '';
                      hdrRetryAfter = this.getResponseHeader('retry-after') || '';
                    } catch (_) {}
                    const getHdr = (name) => {
                      const ln = String(name || '').toLowerCase();
                      if (ln === 'x-rate-limit-reset') return hdrReset;
                      if (ln === 'retry-after') return hdrRetryAfter;
                      return '';
                    };
                    setTimeout(() => handleNativeXhrLoadEnd(meta, status, getHdr, rawText), 0);
                  } catch (_) {}
                });
                try {
                  this.addEventListener('loadend', onLoadEnd, { once: true });
                } catch (_) {
                  try {
                    this.addEventListener('loadend', onLoadEnd);
                  } catch (__) {}
                }
              }
            }
          } catch (_) {}
          try {
            return arguments.length === 0 ? origSend.call(this) : origSend.call(this, body);
          } catch (sendErr) {
            if (trackedMeta && trackedMeta.inFlightFollowKey) {
              const fRec = state.followNativeXhrState.get(trackedMeta.inFlightFollowKey);
              trackedMeta.inFlightFollowKey = '';
              if (fRec) fRec.inFlight = Math.max(0, fRec.inFlight - 1);
            }
            throw sendErr;
          }
        };
        if (hasExportFunction) {
          exportFunction(sendWrapper, XHRProto, { defineAs: 'send' });
        } else {
          XHRProto.send = sendWrapper;
        }
      }

      if (typeof origSetRequestHeader === 'function') {
        const setHdrWrapper = function (name, value) {
          try {
            if (typeof name === 'string' && typeof value === 'string') {
              const lname = name.toLowerCase();
              if (lname === 'authorization' && value.startsWith('Bearer ')) {
                if (state.capturedBearer !== value) interceptorStats.bearerCaptured++;
                state.capturedBearer = value;
              } else if (
                lname === 'x-client-transaction-id' ||
                lname === 'x-xp-forwarded-for' ||
                lname === 'x-client-uuid'
              ) {
                const key = this && this.wrappedJSObject ? this.wrappedJSObject : this;
                const meta = key ? xhrMetaMap.get(key) : null;
                if (meta && meta.reqHeaders) {
                  meta.reqHeaders[lname] = value;
                }
                if (lname !== 'x-client-transaction-id' && value) {
                  state.capturedExtraHeaders[lname] = value;
                }
              }
            }
          } catch (_) {}
          return origSetRequestHeader.call(this, name, value);
        };
        if (hasExportFunction) {
          exportFunction(setHdrWrapper, XHRProto, { defineAs: 'setRequestHeader' });
        } else {
          XHRProto.setRequestHeader = setHdrWrapper;
        }
      }

      const defineSafeGetter = (propName, origDesc, requireString) => {
        if (!origDesc || typeof origDesc.get !== 'function') return;
        const origGet = origDesc.get;
        const wrappedGet = exportToPage(function () {
          const raw = origGet.call(this);
          try {
            if (this.readyState !== 4) return raw;
            const key = this && this.wrappedJSObject ? this.wrappedJSObject : this;
            const meta = key ? xhrMetaMap.get(key) : null;
            if (!meta || !meta.url) return raw;
            const rt = this.responseType;
            const isGqlKind =
              meta.kind === 'follow_list' ||
              meta.kind === 'profile_gql' ||
              meta.kind === 'other_gql';
            if (rt && rt !== 'text') {
              if (!meta.countedNonText && isGqlKind) {
                meta.countedNonText = true;
                interceptorStats.gqlNonTextResponses++;
              }
              return raw;
            }
            if (requireString && typeof raw !== 'string') return raw;
            if (!meta.countedText && isGqlKind) {
              meta.countedText = true;
              interceptorStats.gqlTextResponses++;
              interceptorStats.lastGqlAt = Date.now();
            }
            // Never patch/observe 4xx/5xx error bodies (including reads from our own onLoadEnd)
            const st = Number(this.status) || 0;
            if (st >= 400) return raw;
            if (meta.kind === 'follow_list') {
              if (meta.cachedRaw !== raw) {
                meta.cachedRaw = raw;
                meta.cachedOut = patchFollowListJson(
                  meta.url,
                  raw,
                  meta.routeHandle,
                  meta.reqHeaders
                );
              }
              return meta.cachedOut;
            }
            if (meta.kind === 'm3u8' && state.config.forceMaxMediaQuality) {
              if (meta.cachedRaw !== raw) {
                meta.cachedRaw = raw;
                meta.cachedOut = patchHlsMasterPlaylist(raw);
              }
              return meta.cachedOut;
            }
            if (meta.kind === 'profile_gql' && !meta.observed) {
              meta.observed = true;
              observeProfileGqlResponse(meta.url, raw);
            }
            return raw;
          } catch (_) {
            return raw;
          }
        });
        const desc = new rawWin.Object();
        desc.configurable = true;
        desc.enumerable = Boolean(origDesc.enumerable);
        desc.get = wrappedGet;
        rawWin.Object.defineProperty(XHRProto, propName, desc);
      };

      defineSafeGetter('responseText', origRespTextDesc, false);
      defineSafeGetter('response', origRespDesc, true);
      interceptorStats.installed = true;
    } catch (err) {
      try {
        console.warn('[X-Enhancer] XHR interceptor skipped:', err);
      } catch (_) {}
    }
  }

  // Install immediately at document-start!
  installNetworkInterceptor();

  // =========================================================================
  // 3. X Block / Unblock API & Rate-Limit-Safe Auto-Block Queue
  // =========================================================================
  let cookieCacheRaw = null;
  let cookieCacheMap = new Map();

  function getCookie(name) {
    // document.cookie is cheap to read but building a RegExp per lookup is not, and this is
    // called for every tweet / every API call. Re-parse only when the cookie string changes.
    let raw = '';
    try {
      raw = document.cookie || '';
    } catch (_) {}
    if (raw !== cookieCacheRaw) {
      cookieCacheRaw = raw;
      cookieCacheMap = new Map();
      for (const part of raw.split(';')) {
        const idx = part.indexOf('=');
        if (idx <= 0) continue;
        const k = part.slice(0, idx).trim();
        if (!k || cookieCacheMap.has(k)) continue;
        let v = part.slice(idx + 1).trim();
        try {
          v = decodeURIComponent(v);
        } catch (_) {}
        cookieCacheMap.set(k, v);
      }
    }
    return cookieCacheMap.get(name) || '';
  }

  let cachedFiberViewerUid = '';
  let cachedFiberViewerUidAt = 0;

  function getLoggedInUserId() {
    const twid = getCookie('twid');
    if (twid) {
      const cleaned = twid.replace(/^["']+|["']+$/g, '').trim();
      const m = cleaned.match(/^(?:u=)?(\d+)$/);
      if (m && m[1]) return m[1];
    }
    const now = Date.now();
    if (cachedFiberViewerUid && now - cachedFiberViewerUidAt < 3000) {
      return cachedFiberViewerUid;
    }
    cachedFiberViewerUidAt = now;
    try {
      const anchor =
        (typeof getPrimaryColumn === 'function' ? getPrimaryColumn() : null) ||
        document.querySelector('[data-testid="primaryColumn"], main');
      if (anchor && typeof walkFiber === 'function') {
        const foundUid = walkFiber(anchor, 60, (cur) => {
          const snCtx = cur.stateNode && cur.stateNode.context;
          if (snCtx && snCtx.viewerUserId) return String(snCtx.viewerUserId);
          const p = cur.memoizedProps;
          const st = (p && p.store) || (p && p.value && p.value.store) || (snCtx && snCtx.store);
          if (st && typeof st.getState === 'function') {
            const sid = st.getState()?.session?.user_id;
            if (sid) return String(sid);
          }
          return undefined;
        });
        if (foundUid) {
          cachedFiberViewerUid = foundUid;
          return foundUid;
        }
      }
    } catch (_) {}
    cachedFiberViewerUid = '';
    return '';
  }

  let cachedProfileLinkEl = null;

  function getLoggedInHandle() {
    let profileLink = cachedProfileLinkEl;
    if (!profileLink || !profileLink.isConnected) {
      profileLink = document.querySelector('[data-testid="AppTabBar_Profile_Link"]');
      cachedProfileLinkEl = profileLink || null;
    }
    const href = profileLink ? profileLink.getAttribute('href') : '';
    if (href && href.startsWith('/')) {
      const h = href.slice(1).split('/')[0].toLowerCase();
      if (h) return h;
    }
    try {
      const acctBtn = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]');
      if (acctBtn) {
        const m = String(acctBtn.textContent || '').match(/@([a-zA-Z0-9_]{1,20})\b/);
        if (m && m[1]) return m[1].toLowerCase();
      }
    } catch (_) {}
    const myUid = getLoggedInUserId();
    if (myUid) {
      try {
        const initialUser = rawWin?.__INITIAL_STATE__?.entities?.users?.entities?.[myUid];
        const sn = initialUser && String(initialUser.screen_name || '').trim().toLowerCase();
        if (sn) return sn;
      } catch (_) {}
    }
    return '';
  }

  // Single place that knows how to authenticate against X's internal REST / GraphQL API.
  function buildXApiHeaders(ct0, extra, options) {
    const includeCaptured = !(options && options.includeCapturedExtraHeaders === false);
    const h = {
      authorization: state.capturedBearer,
      'x-csrf-token': ct0,
      'x-twitter-auth-type': 'OAuth2Session',
      'x-twitter-active-user': 'yes',
    };
    const lang = (document.documentElement && document.documentElement.lang) || '';
    if (lang) h['x-twitter-client-language'] = lang;
    if (includeCaptured && state.capturedExtraHeaders) {
      if (state.capturedExtraHeaders['x-xp-forwarded-for']) {
        h['x-xp-forwarded-for'] = state.capturedExtraHeaders['x-xp-forwarded-for'];
      }
      if (state.capturedExtraHeaders['x-client-uuid']) {
        h['x-client-uuid'] = state.capturedExtraHeaders['x-client-uuid'];
      }
    }
    return extra ? Object.assign(h, extra) : h;
  }

  // Parse X's rate-limit headers into an absolute "retry after" timestamp (ms).
  function getRateLimitResetAt(res, fallbackMs = 60_000) {
    try {
      const reset = Number(res && res.headers && res.headers.get('x-rate-limit-reset'));
      if (Number.isFinite(reset) && reset > 0) {
        const at = reset * 1000 + 2000;
        // Guard against clock skew / bogus values: clamp to [5s, 60min] from now.
        return Math.min(Math.max(at, Date.now() + 5_000), Date.now() + 60 * 60_000);
      }
      const retryAfter = Number(res && res.headers && res.headers.get('retry-after'));
      if (Number.isFinite(retryAfter) && retryAfter > 0) {
        return Date.now() + Math.min(retryAfter * 1000, 60 * 60_000);
      }
    } catch (_) {}
    return Date.now() + fallbackMs;
  }

  /**
   * Authenticated request to x.com's internal API.
   * Resolves { ok, status, res, data, rawErrorText, error, rateLimitedUntil, accountMismatch }. Never throws.
   */
  async function xApi(url, options = {}) {
    const {
      method = 'GET',
      body,
      contentType,
      extraHeaders,
      timeoutMs = 20_000,
      parseJson = true,
      expectedAccountUid = '',
    } = options;
    if (expectedAccountUid) {
      const liveUid = getLoggedInUserId();
      if (!liveUid || liveUid !== String(expectedAccountUid)) {
        return {
          ok: false,
          status: 0,
          accountMismatch: true,
          error: t('err_acct_switched'),
        };
      }
    }
    const ct0 = getCookie('ct0');
    if (!ct0) return { ok: false, status: 0, error: t('err_no_ct0') };
    let isCrossOrigin = false;
    try {
      const parsedUrl = new URL(url, location.origin);
      const isAllowedOrigin =
        parsedUrl.origin === location.origin ||
        (parsedUrl.protocol === 'https:' &&
          /^(?:[a-z0-9-]+\.)?(?:x|twitter)\.com$/i.test(parsedUrl.hostname));
      if (!isAllowedOrigin) {
        return { ok: false, status: 0, error: 'Rejected non-X API origin' };
      }
      isCrossOrigin = parsedUrl.origin !== location.origin;
    } catch (_) {
      return { ok: false, status: 0, error: 'Invalid API URL' };
    }
    const extra = {};
    if (extraHeaders && typeof extraHeaders === 'object') {
      for (const [k, v] of Object.entries(extraHeaders)) {
        if (k && typeof v === 'string' && v) extra[k] = v;
      }
    }
    if (contentType) extra['content-type'] = contentType;
    const includeCapturedExtraHeaders =
      options.includeCapturedExtraHeaders !== undefined
        ? Boolean(options.includeCapturedExtraHeaders)
        : !isCrossOrigin;
    const reqHeaders = buildXApiHeaders(
      ct0,
      Object.keys(extra).length > 0 ? extra : null,
      { includeCapturedExtraHeaders }
    );

    // On Firefox/Zen: prefer Mozilla's container-aware `content.fetch` first (exact Multi-Account
    // Container / Zen Workspace cookies with zero Xray wrapper overhead), then Xray-safe `pageWin.fetch`
    // with single-shot `cloneInto` (headers inside cloned object so Xray never throws on property set).
    const contentGlobal =
      typeof content !== 'undefined' && content && typeof content.fetch === 'function'
        ? content
        : null;
    const startFetch = (mode) => {
      // mode: 'content' | 'page' | 'sandbox'
      const useContent = mode === 'content' && Boolean(contentGlobal);
      const fWin =
        mode === 'page' && pageWin && pageWin !== window && typeof pageWin.fetch === 'function'
          ? pageWin
          : null;
      const AbortCtor = useContent
        ? typeof contentGlobal.AbortController === 'function'
          ? contentGlobal.AbortController
          : typeof AbortController === 'function'
            ? AbortController
            : null
        : fWin && typeof fWin.AbortController === 'function'
          ? fWin.AbortController
          : typeof AbortController === 'function'
            ? AbortController
            : null;
      let ctrl = null;
      try {
        ctrl = AbortCtor ? new AbortCtor() : null;
      } catch (_) {
        ctrl = null;
      }
      const timerId = ctrl
        ? setTimeout(() => {
            try {
              ctrl.abort();
            } catch (_) {}
          }, timeoutMs)
        : 0;
      const init = {
        method,
        credentials: 'include',
        headers: reqHeaders,
        body,
        signal: ctrl ? ctrl.signal : undefined,
      };
      let fetchInit = init;
      if (fWin && typeof cloneInto === 'function') {
        try {
          const plainInit =
            body !== undefined
              ? { method, credentials: 'include', headers: reqHeaders, body }
              : { method, credentials: 'include', headers: reqHeaders };
          const cloned = cloneInto(plainInit, fWin);
          if (ctrl && ctrl.signal) {
            try {
              const targetObj = cloned && cloned.wrappedJSObject ? cloned.wrappedJSObject : cloned;
              targetObj.signal = ctrl.signal;
            } catch (_) {}
          }
          fetchInit = cloned;
        } catch (_) {
          fetchInit = init;
        }
      }
      try {
        const promise = useContent
          ? contentGlobal.fetch.call(contentGlobal, url, init)
          : fWin
            ? fWin.fetch.call(fWin, url, fetchInit)
            : fetch(url, init);
        return { promise, timerId, mode: useContent ? 'content' : fWin ? 'page' : 'sandbox' };
      } catch (syncErr) {
        if (timerId) clearTimeout(timerId);
        throw syncErr;
      }
    };

    let timer = 0;
    try {
      let req;
      if (contentGlobal) {
        try {
          req = startFetch('content');
        } catch (_) {
          try {
            req = startFetch('page');
          } catch (__) {
            req = startFetch('sandbox');
          }
        }
      } else {
        try {
          req = startFetch('page');
        } catch (_) {
          req = startFetch('sandbox');
        }
      }
      timer = req.timerId;
      let res;
      try {
        res = await req.promise;
      } catch (firstErr) {
        const firstAborted = Boolean(firstErr && firstErr.name === 'AbortError');
        const isSafeMethod = String(method || 'GET').toUpperCase() === 'GET';
        // Never retry mutating POSTs or fall back to sandbox fetch on Firefox (container cookie isolation)
        if (!firstAborted && req.mode === 'page' && isSafeMethod && !IS_FIREFOX) {
          if (timer) {
            clearTimeout(timer);
            timer = 0;
          }
          const fallbackReq = startFetch('sandbox');
          timer = fallbackReq.timerId;
          res = await fallbackReq.promise;
        } else {
          throw firstErr;
        }
      }
      if (!res.ok) {
        let rawErrorText = '';
        try {
          rawErrorText = await res.text();
        } catch (_) {}
        if (res.status === 429) {
          const until = getRateLimitResetAt(res);
          return {
            ok: false,
            status: 429,
            res,
            rawErrorText,
            rateLimitedUntil: until,
            error: 'HTTP 429',
          };
        }
        return { ok: false, status: res.status, res, rawErrorText, error: `HTTP ${res.status}` };
      }
      let data = null;
      if (parseJson) {
        // Parse via res.text() -> JSON.parse so Firefox/Zen pageWin.fetch responses always yield
        // pure sandbox-realm Objects/Arrays (avoiding Xray wrapper Symbol.iterator / property issues).
        try {
          if (typeof res.text === 'function') {
            const rawBody = await res.text();
            data = rawBody ? JSON.parse(rawBody) : null;
          } else if (typeof res.json === 'function') {
            data = await res.json();
          }
        } catch (_) {
          try {
            if (typeof res.json === 'function') data = await res.json();
          } catch (__) {
            data = null;
          }
        }
      }
      return { ok: true, status: res.status, res, data };
    } catch (err) {
      const aborted = Boolean(err && err.name === 'AbortError');
      return { ok: false, status: 0, aborted, error: aborted ? t('err_timeout') : String(err) };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // =========================================================================
  // 3a. Account-Isolated Rate-Limit CD Tracker & Auto-Retry Engine
  // =========================================================================
  const RATE_LIMIT_CATEGORY_LABELS = Object.freeze({
    follow: '关注与取消关注',
    block: '屏蔽与取消屏蔽',
    follow_list: '关注列表加载',
    media_probe: '主页媒体检测',
  });

  const RATE_LIMIT_BACKOFF_MS = Object.freeze({
    follow: [15 * 60_000, 30 * 60_000, 60 * 60_000],
    block: [2 * 60_000, 5 * 60_000, 15 * 60_000],
    follow_list: [5 * 60_000, 15 * 60_000, 15 * 60_000],
    media_probe: [5 * 60_000, 15 * 60_000],
  });

  const RATE_LIMIT_RETRY_SPACING_MS = Object.freeze({
    follow: { base: 3500, jitter: 1500 },
    block: { base: 1500, jitter: 500 },
  });

  const RATE_LIMIT_ERROR_CODES = new Set([88, 161, 205, 344]);
  const HARD_LOCK_ERROR_CODES = new Set([32, 64, 215, 326]);
  const PERMANENT_TARGET_ERROR_CODES = new Set([50, 108, 160, 162]);

  function formatCountdownMs(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    if (totalSec <= 0) return t('rl_retry_soon');
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const loc = getActiveLocale();
    if (loc === 'zh-CN') {
      if (h > 0) return `${h}小时${String(m).padStart(2, '0')}分`;
      if (m > 0) return `${m}分${String(s).padStart(2, '0')}秒`;
      return `${s}秒`;
    }
    if (loc === 'zh-TW') {
      if (h > 0) return `${h}小時${String(m).padStart(2, '0')}分`;
      if (m > 0) return `${m}分${String(s).padStart(2, '0')}秒`;
      return `${s}秒`;
    }
    if (loc === 'ja') {
      if (h > 0) return `${h}時間${String(m).padStart(2, '0')}分`;
      if (m > 0) return `${m}分${String(s).padStart(2, '0')}秒`;
      return `${s}秒`;
    }
    if (loc === 'ko') {
      if (h > 0) return `${h}시간 ${String(m).padStart(2, '0')}분`;
      if (m > 0) return `${m}분 ${String(s).padStart(2, '0')}초`;
      return `${s}초`;
    }
    if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
    if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
    return `${s}s`;
  }

  function formatRateLimitActionLabel(category, action) {
    if (category === 'follow') return action === 'destroy' ? t('rl_act_unfollow') : t('rl_act_follow');
    if (category === 'block') return action === 'destroy' ? t('rl_act_unblock') : t('rl_act_block');
    return category;
  }

  function parseTwitterErrorPayload(rawText) {
    const codes = [];
    const messages = [];
    if (!rawText || typeof rawText !== 'string') {
      return { codes, messages, firstCode: 0, firstMessage: '' };
    }
    try {
      const parsed = JSON.parse(rawText);
      const list = Array.isArray(parsed && parsed.errors) ? parsed.errors : [];
      for (const e of list) {
        if (!e || typeof e !== 'object') continue;
        const c = Number(e.code);
        if (Number.isFinite(c) && c > 0) codes.push(c);
        if (typeof e.message === 'string' && e.message.trim()) {
          messages.push(e.message.trim());
        }
      }
      if (typeof parsed.error === 'string' && parsed.error.trim()) {
        messages.push(parsed.error.trim());
      }
    } catch (_) {}
    return {
      codes,
      messages,
      firstCode: codes[0] || 0,
      firstMessage: messages[0] || '',
    };
  }

  function classifyRateLimitResponse(status, getHeaderFn, rawText, category, prevStrikes = 0) {
    const now = Date.now();
    const errInfo = parseTwitterErrorPayload(rawText);
    const joinedMsg = `${errInfo.messages.join(' ')} ${typeof rawText === 'string' ? rawText.slice(0, 300) : ''}`;

    const hasHardLockCode = errInfo.codes.some((c) => HARD_LOCK_ERROR_CODES.has(c));
    if (status === 401 || hasHardLockCode) {
      return {
        isRateLimit: false,
        isHardLock: true,
        isDailyLimit: false,
        isPermanentTargetError: false,
        retryAt: 0,
        source: 'lock',
        errorCode: errInfo.firstCode || status,
        errorMsg:
          errInfo.firstCode === 326
            ? t('rl_err_security')
            : errInfo.firstMessage || t('rl_err_account'),
      };
    }

    const hasPermTargetCode = errInfo.codes.some((c) => PERMANENT_TARGET_ERROR_CODES.has(c));
    if (status === 404 || hasPermTargetCode) {
      return {
        isRateLimit: false,
        isHardLock: false,
        isDailyLimit: false,
        isPermanentTargetError: true,
        retryAt: 0,
        source: 'permanent',
        errorCode: errInfo.firstCode || status,
        errorMsg: errInfo.firstMessage || t('rl_err_target'),
      };
    }

    const hasRateLimitCode = errInfo.codes.some((c) => RATE_LIMIT_ERROR_CODES.has(c));
    const hasRateLimitText =
      /rate\s*limit|too\s*many\s*requests|unable\s*to\s*follow\s*more|over\s*the\s*limit|速度限制|频率限制/i.test(
        joinedMsg
      );
    const isRateLimit = status === 429 || hasRateLimitCode || hasRateLimitText;

    if (!isRateLimit) {
      return {
        isRateLimit: false,
        isHardLock: false,
        isDailyLimit: false,
        isPermanentTargetError: false,
        retryAt: 0,
        source: '',
        errorCode: errInfo.firstCode || status,
        errorMsg: errInfo.firstMessage || (status ? `HTTP ${status}` : t('err_req_failed')),
      };
    }

    const isDailyLimit =
      errInfo.codes.includes(344) || /daily\s*limit|24\s*hour|每日上限/i.test(joinedMsg);

    const readHeader = (name) => {
      if (typeof getHeaderFn !== 'function') return '';
      try {
        return getHeaderFn(name) || '';
      } catch (_) {
        return '';
      }
    };

    const jitterMs = 2000 + Math.floor(Math.random() * 4000);
    let retryAt = 0;
    let source = 'backoff';

    if (isDailyLimit) {
      retryAt = now + 60 * 60_000 + jitterMs;
      source = 'daily_limit';
    } else {
      const resetSec = Number(readHeader('x-rate-limit-reset'));
      if (Number.isFinite(resetSec) && resetSec > 0) {
        const headerAt = resetSec * 1000 + 3000;
        const delta = headerAt - now;
        // Only trust header when it represents a genuine cooldown window (15s .. 60min).
        // Velocity limits (e.g. code 161 on friendships/create) often return 0 or an expired reset.
        if (delta >= 15_000 && delta <= 60 * 60_000) {
          retryAt = headerAt + Math.floor(Math.random() * 3000);
          source = 'header';
        }
      }
      if (!retryAt) {
        const retryAfterSec = Number(readHeader('retry-after'));
        if (Number.isFinite(retryAfterSec) && retryAfterSec >= 15 && retryAfterSec <= 3600) {
          retryAt = now + retryAfterSec * 1000 + 3000;
          source = 'retry-after';
        }
      }
      if (!retryAt) {
        const steps = RATE_LIMIT_BACKOFF_MS[category] || RATE_LIMIT_BACKOFF_MS.follow;
        const idx = Math.min(Math.max(0, Number(prevStrikes) || 0), steps.length - 1);
        retryAt = now + steps[idx] + jitterMs;
        source = 'backoff';
      }
    }

    const errorMsg = isDailyLimit
      ? t('rl_err_daily')
      : errInfo.firstCode === 161
        ? t('rl_err_follow_rl')
        : t('rl_err_req_rl');

    return {
      isRateLimit: true,
      isHardLock: false,
      isDailyLimit,
      isPermanentTargetError: false,
      retryAt,
      source,
      errorCode: errInfo.firstCode || status,
      errorMsg,
    };
  }

  function getAccountCooldown(accountUid, category) {
    const uid = String(accountUid || '').trim();
    if (!uid) return null;
    const bucket = state.rateLimitStore?.byAccount?.[uid];
    const cd = bucket?.cooldowns?.[category];
    if (!cd || typeof cd !== 'object') return null;
    return cd;
  }

  function getAccountCooldownUntil(accountUid, category) {
    const cd = getAccountCooldown(accountUid, category);
    if (!cd) return 0;
    return Number(cd.until) > Date.now() ? Number(cd.until) : 0;
  }

  function setAccountCooldown(accountUid, category, until, meta = {}) {
    state.rateLimitStore = loadRateLimitStore();
    const uid = String(accountUid || '').trim();
    const bucket = ensureRateLimitAccountBucket(uid, meta.handle || '');
    if (!bucket) return 0;
    const prev = bucket.cooldowns[category] || { until: 0, strikes: 0 };
    const nextUntil = Math.max(Number(until) || 0, Number(prev.until) || 0);
    const nextStrikes =
      meta.bumpStrikes === false
        ? Number(prev.strikes) || 0
        : Math.min(6, (Number(prev.strikes) || 0) + 1);
    bucket.cooldowns[category] = {
      until: nextUntil,
      strikes: nextStrikes,
      source: String(meta.source || prev.source || 'backoff'),
      reason: String(meta.reason || prev.reason || '').slice(0, 120),
      updatedAt: Date.now(),
    };
    // Keep every pending task in THIS SAME account's category aligned with the cooldown
    for (const item of bucket.queue) {
      if (item.accountUid === uid && item.category === category && item.status === 'pending') {
        if (item.retryAt < nextUntil) item.retryAt = nextUntil;
      }
    }
    saveRateLimitStore(state.rateLimitStore);
    requestPanelRender();
    scheduleRateLimitTick();
    return nextUntil;
  }

  function resetAccountCooldownStrikes(accountUid, category, options) {
    const uid = String(accountUid || '').trim();
    if (!uid) return;
    const forceReload = Boolean(options && options.forceReload);
    if (!forceReload) {
      const memCd = state.rateLimitStore?.byAccount?.[uid]?.cooldowns?.[category];
      if (!memCd || (memCd.strikes === 0 && !(Number(memCd.until) > Date.now()))) return;
    }
    state.rateLimitStore = loadRateLimitStore();
    const bucket = state.rateLimitStore?.byAccount?.[uid];
    if (!bucket || !bucket.cooldowns || !bucket.cooldowns[category]) return;
    const cd = bucket.cooldowns[category];
    if (cd.strikes !== 0 || cd.until > Date.now()) {
      cd.strikes = 0;
      cd.until = 0;
      cd.updatedAt = Date.now();
      saveRateLimitStore(state.rateLimitStore);
      requestPanelRender();
    }
  }

  function isRetryEnabledForCategory(category) {
    if (!state.config.enableRateLimitAutoRetry) return false;
    if (category === 'follow') return Boolean(state.config.retryFollowOnRateLimit);
    if (category === 'block') return Boolean(state.config.retryBlockOnRateLimit);
    return false;
  }

  function recordRecentUserHint(targetUid, screenName, name) {
    const uid = String(targetUid || '').trim();
    if (!/^\d+$/.test(uid)) return;
    const sn = sanitizeScreenName(screenName);
    const nm = String(name || '').trim().slice(0, 80);
    if (!sn && !nm) return;
    const prev = state.recentUserActionHints.get(uid) || {};
    state.recentUserActionHints.set(uid, {
      screenName: sn || prev.screenName || '',
      name: nm || prev.name || '',
      ts: Date.now(),
    });
    if (state.recentUserActionHints.size > 300) {
      state.recentUserActionHints.delete(state.recentUserActionHints.keys().next().value);
    }
  }

  function resolveUserHint(targetUid, fallbackScreenName, fallbackName) {
    const uid = String(targetUid || '').trim();
    let screenName = sanitizeScreenName(fallbackScreenName);
    let name = String(fallbackName || '').trim();
    if (uid) {
      const hint = state.recentUserActionHints.get(uid);
      if (hint) {
        if (!screenName && hint.screenName) screenName = hint.screenName;
        if (!name && hint.name) name = hint.name;
      }
      if (!screenName) {
        const prof = state.profileUserById.get(uid);
        if (prof && prof.screenName) screenName = sanitizeScreenName(prof.screenName);
      }
      if (!screenName) {
        for (const map of state.followUsersByRoute.values()) {
          const rec = map.get(uid);
          if (rec) {
            if (rec.screenName) screenName = sanitizeScreenName(rec.screenName);
            if (!name && rec.name) name = rec.name;
            break;
          }
        }
      }
      if (!screenName && typeof document !== 'undefined') {
        try {
          const btn = document.querySelector(
            `button[data-testid="${CSS.escape(uid)}-follow"], button[data-testid="${CSS.escape(uid)}-unfollow"]`
          );
          const cell = btn && btn.closest('[data-testid="UserCell"]');
          if (cell) {
            const info = extractUserInfoFromDomCell(cell, { uid });
            if (info && info.screenName) screenName = sanitizeScreenName(info.screenName);
            if (!name && info && info.name) name = info.name;
          }
        } catch (_) {}
      }
    }
    return { screenName, name };
  }

  function enqueueRateLimitRetry(opts) {
    if (!opts || !opts.accountUid || !opts.targetUserId) return null;
    const accountUid = String(opts.accountUid).trim();
    const targetUserId = String(opts.targetUserId).trim();
    const category = opts.category === 'block' ? 'block' : opts.category === 'follow' ? 'follow' : '';
    const action = opts.action === 'destroy' ? 'destroy' : 'create';
    if (!/^\d+$/.test(accountUid) || !/^\d+$/.test(targetUserId) || !category) return null;
    if (accountUid === targetUserId) return null;
    if (!isRetryEnabledForCategory(category)) return null;

    state.rateLimitStore = loadRateLimitStore();
    const bucket = ensureRateLimitAccountBucket(accountUid, opts.accountHandle || '');
    if (!bucket) return null;

    const now = Date.now();
    const resolved = resolveUserHint(targetUserId, opts.screenName, opts.name);
    const id = `${category}:${targetUserId}`;
    const cdUntil = getAccountCooldownUntil(accountUid, category);
    const retryAt = Math.max(Number(opts.retryAt) || now + 60_000, cdUntil);

    let item = bucket.queue.find((q) => q.id === id && q.accountUid === accountUid);
    if (item) {
      item.action = action;
      if (resolved.screenName) item.screenName = resolved.screenName;
      if (resolved.name) item.name = resolved.name;
      if (opts.accountHandle) item.accountHandle = String(opts.accountHandle).replace(/^@/, '');
      item.reason = String(opts.reason || item.reason || 'native');
      item.updatedAt = now;
      item.retryAt = Math.max(item.retryAt || 0, retryAt);
      item.lastError = String(opts.lastError || item.lastError || t('rl_err_triggered')).slice(0, 160);
      item.status = opts.isDailyLimit ? 'paused' : 'pending';
    } else {
      if (bucket.queue.length >= MAX_RETRY_QUEUE_PER_ACCOUNT) {
        bucket.queue.shift();
      }
      item = {
        id,
        category,
        action,
        targetUserId,
        screenName: resolved.screenName,
        name: resolved.name,
        accountUid,
        accountHandle: String(opts.accountHandle || bucket.handle || '').replace(/^@/, ''),
        reason: String(opts.reason || 'native'),
        createdAt: now,
        updatedAt: now,
        retryAt,
        attempts: 0,
        maxAttempts: 5,
        lastError: String(opts.lastError || t('rl_err_triggered')).slice(0, 160),
        status: opts.isDailyLimit ? 'paused' : 'pending',
      };
      bucket.queue.push(item);
    }

    saveRateLimitStore(state.rateLimitStore);
    requestPanelRender();
    scheduleRateLimitTick();

    if (!opts.silentToast && getLoggedInUserId() === accountUid) {
      const targetLabel = item.screenName ? `@${item.screenName}` : `ID:${targetUserId}`;
      const actLabel = formatRateLimitActionLabel(category, action);
      const acctTag = item.accountHandle ? ` (@${item.accountHandle})` : '';
      const msg = opts.isDailyLimit
        ? t('rl_daily_paused', { act: actLabel, target: targetLabel, acct: acctTag })
        : t('rl_queued_toast', {
            act: actLabel,
            target: targetLabel,
            cd: formatCountdownMs(item.retryAt - Date.now()),
            acct: acctTag,
          });
      showToast(msg, t('view'), () => openControlPanel('ratelimit'));
    }
    return item;
  }

  function cancelQueuedRetryItem(accountUid, category, targetUserId) {
    const uid = String(accountUid || '').trim();
    const id = `${category}:${String(targetUserId || '').trim()}`;
    const memQueue = state.rateLimitStore?.byAccount?.[uid]?.queue;
    if (!Array.isArray(memQueue) || !memQueue.some((q) => q.id === id)) return false;
    state.rateLimitStore = loadRateLimitStore();
    const bucket = state.rateLimitStore?.byAccount?.[uid];
    if (!bucket || !Array.isArray(bucket.queue) || bucket.queue.length === 0) return false;
    const before = bucket.queue.length;
    bucket.queue = bucket.queue.filter((q) => q.id !== id);
    if (bucket.queue.length !== before) {
      saveRateLimitStore(state.rateLimitStore);
      requestPanelRender();
      scheduleRateLimitTick();
      return true;
    }
    return false;
  }

  function pauseAllPendingForAccount(accountUid, reasonText) {
    state.rateLimitStore = loadRateLimitStore();
    const uid = String(accountUid || '').trim();
    const bucket = state.rateLimitStore?.byAccount?.[uid];
    if (!bucket || !Array.isArray(bucket.queue)) return;
    let changed = false;
    for (const item of bucket.queue) {
      if (item.accountUid === uid && item.status === 'pending') {
        item.status = 'paused';
        item.lastError = String(reasonText || t('rl_hard_lock_paused')).slice(0, 160);
        item.updatedAt = Date.now();
        changed = true;
      }
    }
    if (changed) {
      saveRateLimitStore(state.rateLimitStore);
      requestPanelRender();
    }
  }

  function recordQueuedRetrySuccess(accountUid, item) {
    const uid = String(accountUid || '').trim();
    const bucket = ensureRateLimitAccountBucket(uid, item.accountHandle || '');
    if (!bucket) return;
    bucket.queue = bucket.queue.filter((q) => q.id !== item.id);
    bucket.recentDone.unshift({
      category: item.category,
      action: item.action,
      targetUserId: item.targetUserId,
      screenName: item.screenName || '',
      doneAt: Date.now(),
      attempts: (Number(item.attempts) || 0) + 1,
    });
    if (bucket.recentDone.length > MAX_RETRY_DONE_PER_ACCOUNT) {
      bucket.recentDone.length = MAX_RETRY_DONE_PER_ACCOUNT;
    }
    saveRateLimitStore(state.rateLimitStore);
    requestPanelRender();
  }

  function readAccountLeaseMap() {
    const raw = storageGetRaw(RATE_LIMIT_LOCK_KEY);
    const out = {};
    if (!raw) return out;
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return out;
      const now = Date.now();
      if (parsed.byKey && typeof parsed.byKey === 'object') {
        for (const [k, v] of Object.entries(parsed.byKey)) {
          if (v && typeof v === 'object' && v.owner && Number(v.expiresAt) > now) {
            out[k] = { owner: String(v.owner), expiresAt: Number(v.expiresAt) };
          }
        }
      } else if (parsed.accountUid && parsed.owner && Number(parsed.expiresAt) > now) {
        out[`retry:${parsed.accountUid}`] = {
          owner: String(parsed.owner),
          expiresAt: Number(parsed.expiresAt),
        };
      }
    } catch (_) {}
    return out;
  }

  function writeAccountLeaseEntry(lockKey, owner, expiresAt) {
    const byKey = readAccountLeaseMap();
    if (owner && expiresAt > Date.now()) {
      byKey[lockKey] = { owner, expiresAt };
    } else {
      delete byKey[lockKey];
    }
    storageSetRaw(RATE_LIMIT_LOCK_KEY, JSON.stringify({ byKey }), {
      mirrorLocalStorage: false,
    });
  }

  async function acquireAccountLease(scope, accountUid, ttlMs = 60_000) {
    const lockKey = `${scope}:${String(accountUid || '').trim()}`;
    const now = Date.now();
    const cur = readAccountLeaseMap()[lockKey];
    if (cur && cur.owner && cur.owner !== TAB_INSTANCE_ID && cur.expiresAt > now) {
      return false;
    }
    writeAccountLeaseEntry(lockKey, TAB_INSTANCE_ID, now + ttlMs);
    // Short jittered read-back verification so simultaneous tabs cannot both win the lease
    await new Promise((r) => setTimeout(r, 60 + Math.floor(Math.random() * 110)));
    const verify = readAccountLeaseMap()[lockKey];
    return Boolean(verify && verify.owner === TAB_INSTANCE_ID);
  }

  function renewAccountLease(scope, accountUid, ttlMs = 60_000) {
    const lockKey = `${scope}:${String(accountUid || '').trim()}`;
    const cur = readAccountLeaseMap()[lockKey];
    if (cur && cur.owner && cur.owner !== TAB_INSTANCE_ID && cur.expiresAt > Date.now()) {
      return false;
    }
    writeAccountLeaseEntry(lockKey, TAB_INSTANCE_ID, Date.now() + ttlMs);
    return true;
  }

  function releaseAccountLease(scope, accountUid) {
    const lockKey = `${scope}:${String(accountUid || '').trim()}`;
    const cur = readAccountLeaseMap()[lockKey];
    if (cur && cur.owner === TAB_INSTANCE_ID) {
      writeAccountLeaseEntry(lockKey, '', 0);
    }
  }

  function applyPostFollowSuccessState(uid, action, data) {
    const targetUid = String(uid);
    const isUnfollow = action === 'destroy';
    const curAcctUid = getLoggedInUserId();
    if (curAcctUid) state.followingCacheByUid.delete(curAcctUid);
    if (isUnfollow) {
      state.followStatusOverrides.set(targetUid, { following: false, pending: false });
      state.newlyFollowedIds.delete(targetUid);
    } else {
      const reqSent = Boolean(data && data.follow_request_sent === true);
      state.followStatusOverrides.set(targetUid, { following: !reqSent, pending: reqSent });
      state.newlyFollowedIds.add(targetUid);
    }
    for (const map of state.followUsersByRoute.values()) {
      const rec = map.get(targetUid);
      if (rec) {
        if (isUnfollow) {
          rec.following = false;
          rec.pending = false;
        } else {
          const reqSent = Boolean(data && data.follow_request_sent === true);
          rec.following = !reqSent;
          rec.pending = reqSent;
        }
      }
    }
    state.lastFollowSearchRenderSig = '';
    if (typeof scheduleFilterBarUpdate === 'function') scheduleFilterBarUpdate();
  }

  async function executeQueuedRetryItem(item, expectedAccountUid) {
    // Triple guard: item owner MUST equal both expectedAccountUid and current live cookie UID.
    const liveUid = getLoggedInUserId();
    if (!liveUid || liveUid !== expectedAccountUid || item.accountUid !== expectedAccountUid) {
      return { outcome: 'aborted_account_mismatch' };
    }

    const bucket = state.rateLimitStore?.byAccount?.[expectedAccountUid];
    const prevStrikes = Number(bucket?.cooldowns?.[item.category]?.strikes) || 0;

    if (item.category === 'follow') {
      const endpoint =
        item.action === 'destroy'
          ? `${location.origin}/i/api/1.1/friendships/destroy.json`
          : `${location.origin}/i/api/1.1/friendships/create.json`;
      const r = await xApi(endpoint, {
        method: 'POST',
        contentType: 'application/x-www-form-urlencoded',
        body: `user_id=${encodeURIComponent(item.targetUserId)}`,
        expectedAccountUid,
      });
      if (r.accountMismatch) return { outcome: 'aborted_account_mismatch' };
      if (r.ok) {
        if (r.data && r.data.screen_name && !item.screenName) {
          item.screenName = sanitizeScreenName(r.data.screen_name);
        }
        resetAccountCooldownStrikes(expectedAccountUid, 'follow');
        applyPostFollowSuccessState(item.targetUserId, item.action, r.data);
        return { outcome: 'ok', data: r.data };
      }
      const cls = classifyRateLimitResponse(
        r.status,
        (h) => r.res && r.res.headers && r.res.headers.get(h),
        r.rawErrorText || r.error || '',
        'follow',
        prevStrikes
      );
      return { outcome: 'error', cls, status: r.status, error: r.error };
    }

    if (item.category === 'block') {
      const endpoint =
        item.action === 'destroy'
          ? `${location.origin}/i/api/1.1/blocks/destroy.json`
          : `${location.origin}/i/api/1.1/blocks/create.json`;
      const r = await xApi(endpoint, {
        method: 'POST',
        contentType: 'application/x-www-form-urlencoded',
        body: `user_id=${encodeURIComponent(item.targetUserId)}`,
        parseJson: false,
        expectedAccountUid,
      });
      if (r.accountMismatch) return { outcome: 'aborted_account_mismatch' };
      if (r.ok) {
        resetAccountCooldownStrikes(expectedAccountUid, 'block');
        state.followingCacheByUid.delete(expectedAccountUid);
        const infoWithOwner = {
          userId: item.targetUserId,
          screenName: item.screenName,
          name: item.name,
          accountUid: expectedAccountUid,
          accountHandle: item.accountHandle || '',
        };
        if (item.action === 'destroy') {
          applyBlockDestroyedLocalState(infoWithOwner, { silentToast: true });
        } else {
          applyBlockCreatedLocalState(infoWithOwner, item.reason || 'manual', { silentToast: true });
        }
        return { outcome: 'ok' };
      }
      const cls = classifyRateLimitResponse(
        r.status,
        (h) => r.res && r.res.headers && r.res.headers.get(h),
        r.rawErrorText || r.error || '',
        'block',
        prevStrikes
      );
      return { outcome: 'error', cls, status: r.status, error: r.error };
    }

    return { outcome: 'aborted_unknown_category' };
  }

  let rateLimitTickTimer = null;

  function scheduleRateLimitTick(options) {
    if (rateLimitTickTimer) {
      clearTimeout(rateLimitTickTimer);
      rateLimitTickTimer = null;
    }
    if (!state.config.enableRateLimitAutoRetry) return;
    const myUid = getLoggedInUserId();
    if (!myUid) return;
    if (options && options.reload) {
      state.rateLimitStore = loadRateLimitStore();
    }
    const bucket = state.rateLimitStore?.byAccount?.[myUid];
    if (!bucket || !Array.isArray(bucket.queue) || bucket.queue.length === 0) return;

    let earliest = Infinity;
    for (const item of bucket.queue) {
      if (item.accountUid !== myUid) continue;
      if (item.status !== 'pending') continue;
      if (!isRetryEnabledForCategory(item.category)) continue;
      const cdUntil = getAccountCooldownUntil(myUid, item.category);
      const dueAt = Math.max(Number(item.retryAt) || 0, cdUntil);
      if (dueAt < earliest) earliest = dueAt;
    }
    if (!Number.isFinite(earliest)) return;

    const jitter = Math.floor(Math.random() * 1200);
    const delay = Math.min(Math.max(earliest - Date.now(), 400) + jitter, 60_000);
    rateLimitTickTimer = setTimeout(() => {
      rateLimitTickTimer = null;
      drainRateLimitQueueForCurrentAccount();
    }, delay);
  }

  async function drainRateLimitQueueForCurrentAccount(options = {}) {
    const forceItemId = options.forceItemId || '';
    const forceAll = Boolean(options.forceAll);
    if (!forceItemId && !forceAll && !state.config.enableRateLimitAutoRetry) return;
    if (state.rateLimitDraining) {
      if (forceItemId || forceAll) showToast(t('rl_draining_toast'));
      return;
    }

    const myUid = getLoggedInUserId();
    if (!myUid) return;

    // Reload latest cross-tab store before checking due tasks
    state.rateLimitStore = loadRateLimitStore();
    const initialBucket = state.rateLimitStore?.byAccount?.[myUid];
    if (!initialBucket || !Array.isArray(initialBucket.queue) || initialBucket.queue.length === 0) {
      return;
    }

    const now = Date.now();
    const hasDue = initialBucket.queue.some((item) => {
      if (item.accountUid !== myUid) return false;
      if (forceItemId) return item.id === forceItemId;
      if (forceAll) return item.status === 'pending' || item.status === 'paused';
      if (item.status !== 'pending' || !isRetryEnabledForCategory(item.category)) return false;
      const cdUntil = getAccountCooldownUntil(myUid, item.category);
      return Math.max(Number(item.retryAt) || 0, cdUntil) <= now;
    });
    if (!hasDue) {
      scheduleRateLimitTick();
      return;
    }

    state.rateLimitDraining = true;
    requestPanelRender();
    const gotLease = await acquireAccountLease('retry', myUid, 60_000);
    if (!gotLease) {
      state.rateLimitDraining = false;
      requestPanelRender();
      if (forceItemId || forceAll) {
        showToast(t('rl_other_tab_toast'));
      }
      if (rateLimitTickTimer) clearTimeout(rateLimitTickTimer);
      rateLimitTickTimer = setTimeout(() => {
        rateLimitTickTimer = null;
        scheduleRateLimitTick({ reload: true });
      }, 6000 + Math.floor(Math.random() * 1500));
      return;
    }

    const generation = state.rateLimitRunGeneration;
    const triedIds = new Set();

    try {
      while (generation === state.rateLimitRunGeneration) {
        if (getLoggedInUserId() !== myUid) break;
        if (!forceItemId && !forceAll && !state.config.enableRateLimitAutoRetry) break;

        state.rateLimitStore = loadRateLimitStore();
        const bucket = state.rateLimitStore?.byAccount?.[myUid];
        if (!bucket || !Array.isArray(bucket.queue) || bucket.queue.length === 0) break;

        const curNow = Date.now();
        const nextItem = bucket.queue.find((item) => {
          if (item.accountUid !== myUid) return false;
          if (triedIds.has(item.id)) return false;
          if (forceItemId) return item.id === forceItemId;
          if (forceAll) return item.status === 'pending' || item.status === 'paused';
          if (item.status !== 'pending' || !isRetryEnabledForCategory(item.category)) return false;
          const cdUntil = getAccountCooldownUntil(myUid, item.category);
          return Math.max(Number(item.retryAt) || 0, cdUntil) <= curNow;
        });

        if (!nextItem) break;
        triedIds.add(nextItem.id);
        if (forceAll && nextItem.status === 'paused') {
          nextItem.status = 'pending';
        }

        if (!renewAccountLease('retry', myUid, 60_000)) break;
        const res = await executeQueuedRetryItem(nextItem, myUid);
        if (!renewAccountLease('retry', myUid, 60_000)) break;

        if (
          res.outcome === 'aborted_account_mismatch' ||
          generation !== state.rateLimitRunGeneration ||
          getLoggedInUserId() !== myUid
        ) {
          break;
        }

        // Re-fetch bucket in case storage updated during await
        state.rateLimitStore = loadRateLimitStore();
        const liveBucket = ensureRateLimitAccountBucket(myUid, getLoggedInHandle());
        let liveItem = liveBucket && liveBucket.queue.find((q) => q.id === nextItem.id);

        if (res.outcome === 'ok') {
          if (liveItem && liveItem.action === nextItem.action) {
            if (nextItem.screenName && !liveItem.screenName) liveItem.screenName = nextItem.screenName;
            recordQueuedRetrySuccess(myUid, liveItem);
          }
          const targetLabel = nextItem.screenName
            ? `@${nextItem.screenName}`
            : `ID:${nextItem.targetUserId}`;
          const isAdBackground = nextItem.reason === 'auto_ad' || nextItem.reason === 'sync_ad';
          if (isAdBackground) {
            if (state.config.showAutoBlockToast) {
              showSidebarAdNotice({
                prefixText: t('ad_blocked_prefix'),
                handleText: targetLabel,
                screenName: nextItem.screenName || '',
                autoHideMs: 6000,
              });
            }
          } else {
            const actLabel = formatRateLimitActionLabel(nextItem.category, nextItem.action);
            const acctHandle = getLoggedInHandle() || nextItem.accountHandle;
            showToast(
              t('rl_auto_done_toast', {
                act: actLabel,
                target: targetLabel,
                acct: acctHandle ? ` (@${acctHandle})` : '',
              })
            );
          }
        } else if (res.outcome === 'error' && res.cls) {
          const cls = res.cls;
          const isAdBackground = nextItem.reason === 'auto_ad' || nextItem.reason === 'sync_ad';
          if (cls.isHardLock) {
            pauseAllPendingForAccount(myUid, cls.errorMsg);
            showToast(t('rl_hard_lock_toast'));
            break;
          }
          if (cls.isPermanentTargetError) {
            cancelQueuedRetryItem(myUid, nextItem.category, nextItem.targetUserId);
            if (!isAdBackground) {
              const targetLabel = nextItem.screenName
                ? `@${nextItem.screenName}`
                : `ID:${nextItem.targetUserId}`;
              showToast(t('rl_removed_perm', { target: targetLabel }));
            }
          } else if (cls.isRateLimit) {
            const nextUntil = setAccountCooldown(myUid, nextItem.category, cls.retryAt, {
              handle: getLoggedInHandle(),
              source: cls.source,
              reason: cls.errorMsg,
            });
            // Re-lookup item from the store reloaded inside setAccountCooldown so mutations persist
            const postBucket = ensureRateLimitAccountBucket(myUid, getLoggedInHandle());
            liveItem = postBucket && postBucket.queue.find((q) => q.id === nextItem.id);
            if (liveItem && liveItem.action === nextItem.action) {
              liveItem.attempts = (Number(liveItem.attempts) || 0) + 1;
              liveItem.updatedAt = Date.now();
              liveItem.retryAt = nextUntil;
              liveItem.lastError = cls.errorMsg;
              if (cls.isDailyLimit || liveItem.attempts >= liveItem.maxAttempts) {
                liveItem.status = 'paused';
                liveItem.lastError = cls.isDailyLimit
                  ? t('rl_paused_suffix', { msg: cls.errorMsg })
                  : t('rl_attempts_paused', { n: liveItem.attempts });
              } else if (forceAll || forceItemId) {
                liveItem.status = 'pending';
              }
              saveRateLimitStore(state.rateLimitStore);
              requestPanelRender();
            }
            if (forceItemId || forceAll) {
              showToast(t('rl_still_limited', { cd: formatCountdownMs(nextUntil - Date.now()) }));
              break;
            }
          } else if (liveItem && liveItem.action === nextItem.action) {
            // Transient network / 5xx error: back off 60s and count attempt
            liveItem.attempts = (Number(liveItem.attempts) || 0) + 1;
            liveItem.updatedAt = Date.now();
            liveItem.retryAt = Date.now() + 60_000;
            liveItem.lastError = cls.errorMsg || res.error || t('rl_retry_failed');
            if (liveItem.attempts >= liveItem.maxAttempts) {
              liveItem.status = 'paused';
            } else if (forceAll || forceItemId) {
              liveItem.status = 'pending';
            }
            saveRateLimitStore(state.rateLimitStore);
            requestPanelRender();
            if (forceItemId) break;
          }
        }

        if (forceItemId) break;

        // Gentle pacing between queued write retries so we don't immediately re-trigger velocity limits
        const spacing = RATE_LIMIT_RETRY_SPACING_MS[nextItem.category] || { base: 2000, jitter: 800 };
        const pauseMs = spacing.base + Math.floor(Math.random() * spacing.jitter);
        await new Promise((r) => setTimeout(r, pauseMs));
      }
    } finally {
      releaseAccountLease('retry', myUid);
      state.rateLimitDraining = false;
      requestPanelRender();
      scheduleRateLimitTick();
    }
  }

  function applyBlockCreatedLocalState(info, reason, opts = {}) {
    const uid = String(info.userId);
    const handleText = info.screenName ? `@${info.screenName}` : uid;

    const liveUid = getLoggedInUserId();
    const myUid = String(info.accountUid || liveUid || '');
    const isSameActiveAccount = !myUid || !liveUid || myUid === liveUid;
    const myHandle = isSameActiveAccount
      ? getLoggedInHandle() || info.accountHandle || ''
      : info.accountHandle || '';

    if (isSameActiveAccount) {
      state.blockedUserIds.add(uid);
      state.unblockedInSession.delete(uid);
    }

    if (reason === 'auto_ad') {
      const entry = {
        userId: uid,
        screenName: sanitizeScreenName(info.screenName),
        name: String(info.name || '').slice(0, 100),
        ts: Date.now(),
        sourceHandle: myHandle,
      };
      state.sharedAdBlockPool[uid] = entry;
      saveSharedAdPool(state.sharedAdBlockPool, { addedEntries: { [uid]: entry } });
      if (myUid) {
        const rec = ensureAccountSyncRecord(myUid);
        rec.handle = myHandle || rec.handle;
        rec.syncedIds[uid] = Date.now();
        delete rec.skippedIds[uid];
        saveAccountSyncMap(state.accountSyncMap, {
          syncedAccountUid: myUid,
          syncedTargetUid: uid,
        });
      }
    } else if (reason === 'sync_ad' && myUid) {
      const rec = ensureAccountSyncRecord(myUid);
      rec.handle = myHandle || rec.handle;
      rec.syncedIds[uid] = Date.now();
      delete rec.skippedIds[uid];
      if (!opts.batchSync) {
        saveAccountSyncMap(state.accountSyncMap, {
          syncedAccountUid: myUid,
          syncedTargetUid: uid,
        });
      }
    }

    recordBlockHistory(
      {
        userId: uid,
        screenName: info.screenName,
        name: info.name,
        reason,
        accountUid: myUid,
        accountHandle: myHandle,
      },
      { deferPersist: Boolean(opts.batchSync) }
    );
    if (!isSameActiveAccount) return;
    if (!opts.batchSync) {
      hideTweetsByUserIdInDom(uid);
    }

    document.querySelectorAll(`[data-xenh-block-uid="${CSS.escape(uid)}"]`).forEach((btn) => {
      btn.classList.add('xenh-blocked');
      const tip = t('unblock_user', { handle: handleText });
      btn.setAttribute('aria-label', tip);
      btn.setAttribute('data-xenh-tip', tip);
    });

    if (opts.silentToast) return;

    if (reason === 'manual') {
      showToast(t('blocked_toast', { handle: handleText }), t('undo'), async () => {
        await executeUnblockUser({ userId: uid, screenName: info.screenName }, { removeFromPool: false });
      });
    } else if (reason === 'auto_ad' && state.config.showAutoBlockToast) {
      showSidebarAdNotice({
        prefixText: t('ad_blocked_prefix'),
        handleText,
        screenName: info.screenName || '',
        actionLabel: t('undo'),
        onAction: async () => {
          const unRes = await executeUnblockUser(
            { userId: uid, screenName: info.screenName },
            { removeFromPool: true, silentToast: true }
          );
          if (unRes && unRes.ok) {
            showSidebarAdNotice({
              prefixText: t('ad_unblocked_prefix'),
              handleText,
              screenName: info.screenName || '',
              autoHideMs: 3500,
            });
          }
        },
      });
    }
  }

  function applyBlockDestroyedLocalState(info, opts = {}) {
    const uid = String(info.userId);
    const handleText = info.screenName ? `@${info.screenName}` : uid;

    state.blockedUserIds.delete(uid);
    state.unblockedInSession.add(uid);

    const myUid = String(info.accountUid || getLoggedInUserId() || '');
    if (myUid) {
      const rec = ensureAccountSyncRecord(myUid);
      delete rec.syncedIds[uid];
      rec.skippedIds[uid] = 'unblocked';
      saveAccountSyncMap(state.accountSyncMap, {
        unblockedAccountUid: myUid,
        unblockedTargetUid: uid,
      });
    }
    if (opts.removeFromPool) {
      delete state.sharedAdBlockPool[uid];
      saveSharedAdPool(state.sharedAdBlockPool, { removedUids: [uid] });
    }

    removeBlockHistory(uid, myUid);
    restoreTweetsByUserIdInDom(uid);

    document.querySelectorAll(`[data-xenh-block-uid="${CSS.escape(uid)}"]`).forEach((btn) => {
      btn.classList.remove('xenh-blocked');
      const tip = t('block_user', { handle: handleText });
      btn.setAttribute('aria-label', tip);
      btn.setAttribute('data-xenh-tip', tip);
    });
    if (!opts.silentToast) {
      showToast(t('unblocked_toast', { handle: handleText }));
    }
  }

  async function callBlockApi(action, userId, expectedAccountUid = '') {
    const ownerUid = String(expectedAccountUid || getLoggedInUserId() || '');
    const endpoint =
      action === 'destroy'
        ? `${location.origin}/i/api/1.1/blocks/destroy.json`
        : `${location.origin}/i/api/1.1/blocks/create.json`;
    const r = await xApi(endpoint, {
      method: 'POST',
      contentType: 'application/x-www-form-urlencoded',
      body: `user_id=${encodeURIComponent(String(userId))}`,
      parseJson: false,
      expectedAccountUid: ownerUid,
    });
    if (r.accountMismatch) {
      return { ok: false, status: 0, accountMismatch: true, error: r.error };
    }
    if (!r.ok) {
      const prevStrikes = Number(getAccountCooldown(ownerUid, 'block')?.strikes) || 0;
      const cls = classifyRateLimitResponse(
        r.status,
        (h) => r.res && r.res.headers && r.res.headers.get(h),
        r.rawErrorText || r.error || '',
        'block',
        prevStrikes
      );
      if (cls.isHardLock) {
        if (ownerUid) pauseAllPendingForAccount(ownerUid, cls.errorMsg);
        return {
          ok: false,
          status: r.status || 401,
          isHardLock: true,
          error: cls.errorMsg || r.error,
        };
      }
      if (cls.isPermanentTargetError) {
        return {
          ok: false,
          status: r.status || 404,
          isPermanentTargetError: true,
          error: cls.errorMsg || r.error,
        };
      }
      if (cls.isRateLimit && ownerUid) {
        const handleForOwner = getLoggedInUserId() === ownerUid ? getLoggedInHandle() : '';
        const until = setAccountCooldown(ownerUid, 'block', cls.retryAt, {
          handle: handleForOwner,
          source: cls.source,
          reason: cls.errorMsg,
        });
        state.rateLimitedUntil = until;
        return {
          ok: false,
          status: r.status || 429,
          isRateLimit: true,
          isDailyLimit: cls.isDailyLimit,
          retryAt: until,
          error: t('rl_err_retry_later', { cd: formatCountdownMs(until - Date.now()) }),
        };
      }
      return { ok: false, status: r.status, error: cls.errorMsg || r.error };
    }
    if (ownerUid) {
      resetAccountCooldownStrikes(ownerUid, 'block');
      cancelQueuedRetryItem(ownerUid, 'block', userId);
    }
    return { ok: true, status: r.status };
  }

  function recordBlockHistory(entry, opts = {}) {
    const uid = String(entry.userId);
    const acctUid = String(entry.accountUid || getLoggedInUserId() || '');
    const acctHandle = String(entry.accountHandle || getLoggedInHandle() || '');
    const baseList = opts.deferPersist ? state.blockHistory : loadBlockHistory();
    const filtered = baseList.filter(
      (item) =>
        !(
          item &&
          String(item.userId) === uid &&
          (!acctUid || !item.accountUid || String(item.accountUid) === acctUid)
        )
    );
    filtered.unshift({
      userId: uid,
      screenName: entry.screenName || '',
      name: entry.name || '',
      reason: entry.reason || 'manual',
      accountUid: acctUid,
      accountHandle: acctHandle,
      ts: Date.now(),
    });
    state.blockHistory = filtered.slice(0, 100);
    if (!opts.deferPersist) {
      saveBlockHistory(state.blockHistory);
      requestPanelRender();
    }
  }

  function removeBlockHistory(userId, accountUid) {
    const uid = String(userId);
    const acctUid = String(accountUid || getLoggedInUserId() || '');
    const latest = loadBlockHistory();
    state.blockHistory = latest.filter(
      (item) =>
        !(
          item &&
          String(item.userId) === uid &&
          (!acctUid || !item.accountUid || String(item.accountUid) === acctUid)
        )
    );
    saveBlockHistory(state.blockHistory);
    requestPanelRender();
  }

  function hideTweetsByUserIdsInDom(uidSet) {
    if (!state.config.hideBlockedTweetsInDom || !uidSet || uidSet.size === 0) return;
    const isDetailPage = STATUS_PATH_RE.test(location.pathname);

    document.querySelectorAll('article[data-testid="tweet"]').forEach((article) => {
      const meta = getTweetMeta(article);
      if (!meta || !uidSet.has(String(meta.userId))) return;
      // Do not hide the focal tweet on its own status detail page (avoid blank page)
      if (isDetailPage && isFocalTweetArticle(article, meta)) return;
      const cell = article.closest('[data-testid="cellInnerDiv"]');
      if (cell) {
        cell.classList.add('xenh-blocked-tweet-cell');
        cell.setAttribute('data-xenh-blocked-uid', String(meta.userId));
      }
    });
  }

  function hideTweetsByUserIdInDom(userId) {
    hideTweetsByUserIdsInDom(new Set([String(userId)]));
  }

  function restoreTweetsByUserIdInDom(userId) {
    const uid = String(userId);
    document.querySelectorAll('[data-testid="cellInnerDiv"].xenh-blocked-tweet-cell').forEach((cell) => {
      const taggedUid = cell.getAttribute('data-xenh-blocked-uid');
      if (taggedUid) {
        if (taggedUid === uid) {
          cell.classList.remove('xenh-blocked-tweet-cell');
          cell.removeAttribute('data-xenh-blocked-uid');
        }
        return;
      }
      const article = cell.querySelector('article[data-testid="tweet"]');
      const meta = article ? getTweetMeta(article) : null;
      if (meta && meta.userId === uid) {
        cell.classList.remove('xenh-blocked-tweet-cell');
      }
    });
  }

  async function executeBlockUser(info, reason, opts = {}) {
    const uid = String(info.userId);
    const handleText = info.screenName ? `@${info.screenName}` : uid;
    const ownerUid = String(info.accountUid || getLoggedInUserId() || '');
    const res = await callBlockApi('create', uid, ownerUid);
    if (!res.ok) {
      if (res.isRateLimit && ownerUid && isRetryEnabledForCategory('block')) {
        enqueueRateLimitRetry({
          accountUid: ownerUid,
          accountHandle: getLoggedInHandle(),
          category: 'block',
          action: 'create',
          targetUserId: uid,
          screenName: info.screenName || '',
          name: info.name || '',
          reason: reason || 'manual',
          retryAt: res.retryAt,
          lastError: res.error,
          isDailyLimit: Boolean(res.isDailyLimit),
          silentToast: reason === 'sync_ad' || reason === 'auto_ad',
        });
      } else if (reason === 'manual') {
        showToast(t('block_failed', { handle: handleText, err: res.error }));
      }
      return res;
    }

    applyBlockCreatedLocalState(info, reason, opts);
    return res;
  }

  async function executeUnblockUser(info, opts = {}) {
    const uid = String(info.userId);
    const handleText = info.screenName ? `@${info.screenName}` : uid;
    const ownerUid = String(info.accountUid || getLoggedInUserId() || '');
    const res = await callBlockApi('destroy', uid, ownerUid);
    if (!res.ok) {
      if (res.isRateLimit && ownerUid && isRetryEnabledForCategory('block')) {
        enqueueRateLimitRetry({
          accountUid: ownerUid,
          accountHandle: getLoggedInHandle(),
          category: 'block',
          action: 'destroy',
          targetUserId: uid,
          screenName: info.screenName || '',
          name: info.name || '',
          reason: 'manual',
          retryAt: res.retryAt,
          lastError: res.error,
          isDailyLimit: Boolean(res.isDailyLimit),
          silentToast: Boolean(opts.silentToast),
        });
      } else {
        showToast(t('unblock_failed', { handle: handleText, err: res.error }));
      }
      return res;
    }

    applyBlockDestroyedLocalState(info, opts);
    return res;
  }

  // =========================================================================
  // 3b. Multi-Account Ad Blocklist Sync Engine
  // =========================================================================
  function getSyncStatsForAccount(accountUid) {
    const poolValues = Object.values(state.sharedAdBlockPool);
    const total = poolValues.length;
    if (!accountUid) {
      return { total, synced: 0, skipped: 0, pending: [], handle: '' };
    }
    const rec = ensureAccountSyncRecord(accountUid);
    let synced = 0;
    let skipped = 0;
    const pending = [];
    for (const entry of poolValues) {
      const uid = entry.userId;
      if (uid === accountUid) {
        skipped++;
        continue;
      }
      if (rec.syncedIds[uid]) {
        synced++;
      } else if (rec.skippedIds[uid] || state.unblockedInSession.has(uid)) {
        skipped++;
      } else {
        pending.push(entry);
      }
    }
    pending.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return {
      total,
      synced,
      skipped,
      pending,
      handle: getLoggedInHandle() || rec.handle || '',
    };
  }

  async function xRestGetJson(pathAndQuery, expectedAccountUid = '') {
    const myUid = String(expectedAccountUid || getLoggedInUserId() || '');
    const r = await xApi(`${location.origin}${pathAndQuery}`, { expectedAccountUid: myUid });
    // Note: read endpoints (friendships/lookup, friends/ids, blocks/ids) have independent rate
    // limits from blocks/create; never poison the 'block' write cooldown or add strikes here.
    return {
      ok: r.ok && r.data != null,
      status: r.status,
      accountMismatch: Boolean(r.accountMismatch),
      data: r.ok ? r.data : null,
    };
  }

  async function fetchFullFollowingAndBlockingSets(myUid) {
    const cached = state.followingCacheByUid.get(myUid);
    if (cached && Date.now() - cached.ts < 10 * 60 * 1000) {
      return { ok: true, followingSet: cached.followingSet, blockingSet: cached.blockingSet };
    }
    const MAX_PAGES = 6; // 6 × 5000 = 30k follows
    const followingSet = new Set();
    let cursor = '-1';
    let exhausted = false;
    for (let page = 0; page < MAX_PAGES; page++) {
      const r = await xRestGetJson(
        `/i/api/1.1/friends/ids.json?user_id=${encodeURIComponent(myUid)}&stringify_ids=true&count=5000&cursor=${encodeURIComponent(cursor)}`,
        myUid
      );
      if (!r.ok || !r.data || !Array.isArray(r.data.ids)) {
        return { ok: false, status: r.status };
      }
      for (const id of r.data.ids) followingSet.add(String(id));
      cursor = String(r.data.next_cursor_str || '0');
      if (cursor === '0') {
        exhausted = true;
        break;
      }
    }
    // An incomplete following set could make us block someone the user follows. Refuse to
    // answer rather than guess.
    if (!exhausted) return { ok: false, status: 0, incomplete: true };

    // The blocking set only lets us skip redundant requests, so a partial set is acceptable.
    const blockingSet = new Set();
    let bCursor = '-1';
    for (let page = 0; page < 4; page++) {
      const blk = await xRestGetJson(
        `/i/api/1.1/blocks/ids.json?stringify_ids=true&count=5000&cursor=${encodeURIComponent(bCursor)}`,
        myUid
      );
      if (!blk.ok || !blk.data || !Array.isArray(blk.data.ids)) break;
      for (const id of blk.data.ids) blockingSet.add(String(id));
      bCursor = String(blk.data.next_cursor_str || '0');
      if (bCursor === '0') break;
    }

    if (getLoggedInUserId() !== myUid) return { ok: false, status: 0 };
    state.followingCacheByUid.set(myUid, { ts: Date.now(), followingSet, blockingSet });
    return { ok: true, followingSet, blockingSet };
  }

  async function inspectRelationshipsForSync(myUid, userIds) {
    // Strategy 1: friendships/lookup.json (checks up to 100 IDs in 1 request)
    const lookupRes = await xRestGetJson(
      `/i/api/1.1/friendships/lookup.json?user_id=${encodeURIComponent(userIds.join(','))}`,
      myUid
    );
    if (lookupRes.ok && Array.isArray(lookupRes.data)) {
      const resultMap = new Map();
      const seen = new Set();
      for (const item of lookupRes.data) {
        const uid = String(item.id_str || item.id || '');
        if (!uid) continue;
        seen.add(uid);
        const conns = Array.isArray(item.connections) ? item.connections : [];
        if (conns.includes('blocking')) resultMap.set(uid, 'already_blocked');
        else if (conns.includes('following') || conns.includes('following_requested'))
          resultMap.set(uid, 'following');
        else resultMap.set(uid, 'safe');
      }
      for (const uid of userIds) {
        // A uid missing from the lookup response may be a transient API omission (or a
        // suspended account). Do NOT persist it as permanently skipped; retry next sync.
        if (!seen.has(uid)) resultMap.set(uid, 'unknown');
      }
      return { ok: true, resultMap };
    }
    if (lookupRes.status === 429) {
      return { ok: false, status: 429 };
    }

    // Strategy 2: friends/ids.json + blocks/ids.json fallback
    const setsRes = await fetchFullFollowingAndBlockingSets(myUid);
    if (setsRes.ok) {
      const resultMap = new Map();
      for (const uid of userIds) {
        if (setsRes.blockingSet.has(uid)) resultMap.set(uid, 'already_blocked');
        else if (setsRes.followingSet.has(uid)) resultMap.set(uid, 'following');
        else resultMap.set(uid, 'safe');
      }
      return { ok: true, resultMap };
    }

    return { ok: false, status: lookupRes.status || setsRes.status || 0 };
  }

  const syncUnknownMissCounts = new Map(); // `${acctUid}:${targetUid}` -> consecutive lookup omissions
  async function syncSharedAdBlocksToCurrentAccount(options = {}) {
    if (state.syncRunning) return;
    const myUid = getLoggedInUserId();
    if (!myUid) {
      if (options.manual) showToast(t('sync_login_required'));
      return;
    }

    const stats = getSyncStatsForAccount(myUid);
    if (stats.pending.length === 0) {
      state.syncStatusText = stats.total > 0 ? t('sync_up_to_date') : '';
      if (options.manual) showToast(t('sync_already_latest'));
      requestPanelRender();
      return;
    }

    state.syncRunning = true;
    state.syncCancelRequested = false;
    const gotSyncLease = await acquireAccountLease('sync', myUid, 60_000);
    if (!gotSyncLease) {
      state.syncRunning = false;
      if (options.manual) showToast(t('sync_other_tab'));
      return;
    }

    state.syncProgress = { done: 0, total: stats.pending.length, currentHandle: '' };
    state.syncStatusText = t('sync_preparing', { n: stats.pending.length });
    requestPanelRender();

    const initRec = ensureAccountSyncRecord(myUid);
    const myHandle = getLoggedInHandle() || initRec.handle || '';
    if (myHandle) initRec.handle = myHandle;

    let newlyBlocked = 0;
    let alreadyBlockedCount = 0;
    let skippedFollowing = 0;
    let historyDirty = false;
    const newlyBlockedEntries = [];
    const newlyBlockedUids = new Set();
    let leaseLost = false;

    // Batch persistence: serialising the whole sync map + firing cross-tab listeners for every
    // single entry is O(n²). Flush every 50 changes / 2s and once at the end.
    let dirtyCount = 0;
    let lastFlushAt = Date.now();
    const markDirty = () => {
      dirtyCount++;
      if (dirtyCount >= 50 || Date.now() - lastFlushAt > 2000) flushSyncMap();
    };
    const flushSyncMap = () => {
      if (!dirtyCount) return;
      dirtyCount = 0;
      lastFlushAt = Date.now();
      saveAccountSyncMap(state.accountSyncMap);
    };

    try {
      // Process in chunks of 100 for batch relationship checks
      outerSync: for (let offset = 0; offset < stats.pending.length; offset += 100) {
        if (state.syncCancelRequested || getLoggedInUserId() !== myUid) break;
        if (!renewAccountLease('sync', myUid, 60_000)) {
          leaseLost = true;
          break;
        }
        const chunk = stats.pending.slice(offset, offset + 100);
        let relMap = null;

        if (state.config.syncSkipFollowing) {
          state.syncStatusText = t('sync_checking_rel', {
            from: offset + 1,
            to: offset + chunk.length,
            total: stats.pending.length,
          });
          requestPanelRender();
          const check = await inspectRelationshipsForSync(
            myUid,
            chunk.map((e) => e.userId)
          );
          if (!check.ok) {
            state.syncStatusText = t('sync_rel_failed', { status: check.status });
            if (options.manual) showToast(t('sync_rel_failed_toast'));
            return;
          }
          relMap = check.resultMap;
        }

        for (const entry of chunk) {
          if (state.syncCancelRequested || getLoggedInUserId() !== myUid) break outerSync;
          const uid = entry.userId;
          const rel = relMap ? relMap.get(uid) : 'safe';
          // Always re-acquire current account record in case a cross-tab merge replaced accountSyncMap
          const curRec = ensureAccountSyncRecord(myUid);

          if (rel === 'already_blocked') {
            curRec.syncedIds[uid] = Date.now();
            state.blockedUserIds.add(uid);
            alreadyBlockedCount++;
            state.syncProgress.done++;
            markDirty();
            continue;
          }
          if (rel === 'following') {
            curRec.skippedIds[uid] = 'following';
            skippedFollowing++;
            state.syncProgress.done++;
            markDirty();
            continue;
          }
          if (rel === 'not_found') {
            curRec.skippedIds[uid] = 'not_found';
            state.syncProgress.done++;
            markDirty();
            continue;
          }
          if (rel === 'unknown' || rel === undefined) {
            const missKey = `${myUid}:${uid}`;
            const misses = (syncUnknownMissCounts.get(missKey) || 0) + 1;
            if (misses >= 3) {
              syncUnknownMissCounts.delete(missKey);
              curRec.skippedIds[uid] = 'not_found';
              markDirty();
            } else {
              syncUnknownMissCounts.set(missKey, misses);
            }
            state.syncProgress.done++;
            continue;
          }
          syncUnknownMissCounts.delete(`${myUid}:${uid}`);

          let waitMs = getAccountCooldownUntil(myUid, 'block') - Date.now();
          while (waitMs > 0) {
            state.syncStatusText = t('sync_rl_wait', { sec: Math.ceil(waitMs / 1000) });
            requestPanelRender({ tab: 'ads' });
            if (!renewAccountLease('sync', myUid, 60_000)) {
              leaseLost = true;
              break outerSync;
            }
            await new Promise((r) => setTimeout(r, Math.min(waitMs, 30_000)));
            if (state.syncCancelRequested || getLoggedInUserId() !== myUid) break outerSync;
            waitMs = getAccountCooldownUntil(myUid, 'block') - Date.now();
          }

          state.syncProgress.currentHandle = entry.screenName ? `@${entry.screenName}` : uid;
          state.syncStatusText = t('sync_progress', {
            handle: state.syncProgress.currentHandle,
            cur: state.syncProgress.done + 1,
            total: state.syncProgress.total,
          });
          requestPanelRender({ tab: 'ads' });

          if (!renewAccountLease('sync', myUid, 60_000)) {
            leaseLost = true;
            break outerSync;
          }
          const res = await executeBlockUser(
            { ...entry, accountUid: myUid, accountHandle: myHandle },
            'sync_ad',
            { batchSync: true }
          );
          if (res.ok) {
            newlyBlocked++;
            newlyBlockedUids.add(uid);
            newlyBlockedEntries.push({
              userId: uid,
              screenName: entry.screenName || '',
              name: entry.name || '',
              reason: 'sync_ad',
              accountUid: myUid,
              accountHandle: myHandle,
              ts: Date.now(),
            });
            historyDirty = true;
            markDirty();
          } else if (res.isHardLock) {
            state.syncStatusText = t('sync_hard_lock');
            if (options.manual) showToast(t('sync_hard_lock_toast'));
            return;
          } else if (res.status === 404 || res.isPermanentTargetError) {
            ensureAccountSyncRecord(myUid).skippedIds[uid] = 'not_found';
            markDirty();
          } else if (res.isRateLimit || res.status === 429) {
            state.syncStatusText = t('sync_rl_paused');
            if (options.manual) showToast(t('sync_rl_paused_toast'));
            return;
          }
          state.syncProgress.done++;
          if (state.syncProgress.done < state.syncProgress.total && !state.syncCancelRequested) {
            await new Promise((r) => setTimeout(r, 1500));
          }
        }
      }

      const switchedMidSync = getLoggedInUserId() !== myUid;
      if (switchedMidSync || leaseLost) {
        state.syncStatusText = '';
      } else if (state.syncCancelRequested) {
        state.syncStatusText = t('sync_stopped', { n: newlyBlocked });
      } else {
        const parts = [];
        if (newlyBlocked > 0) parts.push(t('sync_part_new', { n: newlyBlocked }));
        if (alreadyBlockedCount > 0) parts.push(t('sync_part_already', { n: alreadyBlockedCount }));
        if (skippedFollowing > 0) parts.push(t('sync_part_skipped', { n: skippedFollowing }));
        state.syncStatusText = parts.length > 0 ? `${t('sync_done')} · ${parts.join(' · ')}` : t('sync_done');
        if (options.manual) {
          const acctLabel = myHandle ? `@${myHandle}` : t('current_account');
          showToast(
            newlyBlocked > 0
              ? t('sync_done_toast', { n: newlyBlocked, acct: acctLabel })
              : state.syncStatusText
          );
        } else if (newlyBlocked > 0 && state.config.showAutoBlockToast) {
          showSidebarAdNotice({
            prefixText: t('sync_done_notice', { n: newlyBlocked }),
            autoHideMs: 8000,
          });
        }
      }
    } finally {
      flushSyncMap();
      if (historyDirty && newlyBlockedEntries.length > 0) {
        // Merge with latest cross-tab history instead of clobbering
        const latestHist = loadBlockHistory();
        const deduped = latestHist.filter(
          (item) =>
            !(
              item &&
              newlyBlockedUids.has(String(item.userId)) &&
              (!item.accountUid || String(item.accountUid) === myUid)
            )
        );
        state.blockHistory = [...newlyBlockedEntries.reverse(), ...deduped].slice(0, 100);
        saveBlockHistory(state.blockHistory);
      }
      if (newlyBlockedUids.size > 0 && getLoggedInUserId() === myUid) {
        hideTweetsByUserIdsInDom(newlyBlockedUids);
      }
      releaseAccountLease('sync', myUid);
      state.syncRunning = false;
      state.syncCancelRequested = false;
      requestPanelRender({ immediate: true });
      if (getLoggedInUserId() !== myUid) {
        maybeAutoSyncCurrentAccount();
      }
    }
  }

  let autoSyncTimer = null;
  function maybeAutoSyncCurrentAccount() {
    if (!state.config.syncAdBlocksAcrossAccounts || state.syncRunning) return;
    const myUid = getLoggedInUserId();
    if (!myUid) return;
    const stats = getSyncStatsForAccount(myUid);
    if (stats.pending.length === 0) return;
    if (autoSyncTimer) clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(() => {
      autoSyncTimer = null;
      syncSharedAdBlocksToCurrentAccount({ manual: false });
    }, 1800);
  }

  function checkActiveAccountChanged() {
    const myUid = getLoggedInUserId();
    if (!myUid) return;
    if (myUid !== state.currentAccountUid) {
      const switchedAccount = Boolean(state.currentAccountUid);
      state.currentAccountUid = myUid;
      // Jobs queued under the previous account must never run with the new account's cookies.
      state.adQueue.length = 0;
      state.adQueuedIds.clear();
      state.adFailedUntil.clear();
      state.adQueueGeneration++;
      state.rateLimitRunGeneration++;
      state.rateLimitedUntil = 0;
      state.mediaProbeRateLimitedUntil = 0;
      state.blockedUserIds.clear();
      state.unblockedInSession.clear();
      state.newlyFollowedIds.clear();
      state.followUsersByRoute.clear();
      state.followRouteMeta.clear();
      state.followNativeXhrState.clear();
      state.followStatusOverrides.clear();
      state.followScrollBookmarks.clear();
      if (typeof cancelFollowScrollRestore === 'function') cancelFollowScrollRestore();
      state.capturedExtraHeaders = {};
      state.lastFollowVisitedUser = null;
      state.apiStatsByOp.clear();
      state.followSearchQuery = '';
      state.followSearchHandle = '';
      state.followSearchPumpKey = '';
      state.followSearchStopRequested = true;
      state.followSearchError = '';
      state.lastFollowSearchRenderSig = '';
      state.profileMediaCache.clear();
      state.profileUserByHandle.clear();
      state.profileUserById.clear();
      if (switchedAccount) {
        document.querySelectorAll('[data-testid="cellInnerDiv"].xenh-blocked-tweet-cell').forEach((cell) => {
          cell.classList.remove('xenh-blocked-tweet-cell');
          cell.removeAttribute('data-xenh-blocked-uid');
        });
        resetInlineLikesState();
        restoreAllProfileLikesTab();
      }
      clearSidebarAdNotice();
      const rec = ensureAccountSyncRecord(myUid);
      const h = getLoggedInHandle();
      if (h && rec.handle !== h) {
        rec.handle = h;
        saveAccountSyncMap(state.accountSyncMap);
      }
      for (const uid of Object.keys(rec.syncedIds)) {
        state.blockedUserIds.add(uid);
      }
      state.rateLimitStore = loadRateLimitStore();
      ensureRateLimitAccountBucket(myUid, h);
      scheduleRateLimitTick();
      maybeAutoSyncCurrentAccount();
      requestPanelRender();
    } else {
      const h = getLoggedInHandle();
      const rec = ensureAccountSyncRecord(myUid);
      if (h && rec && rec.handle !== h) {
        rec.handle = h;
        saveAccountSyncMap(state.accountSyncMap);
      }
      if (h && state.rateLimitStore?.byAccount?.[myUid] && state.rateLimitStore.byAccount[myUid].handle !== h) {
        state.rateLimitStore = loadRateLimitStore();
        const freshBucket = ensureRateLimitAccountBucket(myUid, h);
        if (freshBucket) {
          freshBucket.handle = h;
          saveRateLimitStore(state.rateLimitStore);
        }
      }
    }
  }

  // X handles are 1-15 chars of [A-Za-z0-9_]. Anything else from imported JSON is dropped, so a
  // crafted value like "/evil.com" can never turn `'/' + screenName` into an off-site link.
  function sanitizeScreenName(raw) {
    const s = String(raw || '').trim().replace(/^@/, '');
    return /^[A-Za-z0-9_]{1,15}$/.test(s) ? s : '';
  }

  function importSharedAdPoolJson(rawText) {
    const parsed = JSON.parse(rawText);
    const items = [];
    if (Array.isArray(parsed)) {
      for (const x of parsed) {
        if (x && typeof x === 'object' && x.userId) items.push(x);
      }
    } else if (parsed && typeof parsed === 'object') {
      const src = parsed.sharedAdBlockPool && typeof parsed.sharedAdBlockPool === 'object'
        ? parsed.sharedAdBlockPool
        : parsed;
      for (const [k, v] of Object.entries(src)) {
        if (v && typeof v === 'object') {
          items.push({ userId: v.userId || k, screenName: v.screenName || '', name: v.name || '', ts: v.ts || Date.now(), sourceHandle: v.sourceHandle || '' });
        }
      }
    }
    let added = 0;
    for (const item of items) {
      const uid = String(item.userId || '').trim();
      if (!/^\d+$/.test(uid)) continue;
      if (!state.sharedAdBlockPool[uid]) {
        state.sharedAdBlockPool[uid] = {
          userId: uid,
          screenName: sanitizeScreenName(item.screenName),
          name: String(item.name || '').slice(0, 100),
          ts: Number(item.ts) || Date.now(),
          sourceHandle: sanitizeScreenName(item.sourceHandle),
        };
        added++;
      }
    }
    if (added > 0) {
      saveSharedAdPool(state.sharedAdBlockPool);
    }
    return { totalParsed: items.length, added };
  }

  function enqueueAutoBlockAd(info, article) {
    if (!state.config.autoBlockUnfollowedAds) return;
    if (!info || !info.isPromoted) return;
    // Strict safety guardrails: ONLY auto-block when following is explicitly boolean false!
    if (info.following !== false) return;
    if (info.blocking === true) return;

    const uid = String(info.userId || '');
    if (!uid) return;
    const myUid = getLoggedInUserId();
    const myHandle = getLoggedInHandle();
    if (myUid && uid === myUid) return;
    if (myHandle && info.screenName && info.screenName.toLowerCase() === myHandle) return;
    if (
      state.blockedUserIds.has(uid) ||
      state.adQueuedIds.has(uid) ||
      state.unblockedInSession.has(uid)
    ) {
      if (state.blockedUserIds.has(uid) && state.config.hideBlockedTweetsInDom && article) {
        const cell = article.closest('[data-testid="cellInnerDiv"]');
        if (cell) {
          cell.classList.add('xenh-blocked-tweet-cell');
          cell.setAttribute('data-xenh-blocked-uid', uid);
        }
      }
      return;
    }
    const failed = state.adFailedUntil.get(uid);
    if (failed && failed.until > Date.now()) return;

    state.adQueuedIds.add(uid);
    if (state.config.hideBlockedTweetsInDom && article) {
      const cell = article.closest('[data-testid="cellInnerDiv"]');
      if (cell) {
        cell.classList.add('xenh-blocked-tweet-cell');
        cell.setAttribute('data-xenh-blocked-uid', uid);
      }
    }

    state.adQueue.push({
      userId: uid,
      screenName: info.screenName || '',
      name: info.name || '',
      accountUid: myUid,
    });
    drainAutoBlockQueue();
  }

  const AD_FAIL_BACKOFF_MS = [5 * 60_000, 30 * 60_000, 2 * 3600_000];

  function noteAutoBlockFailure(uid) {
    const prev = state.adFailedUntil.get(uid);
    const count = (prev ? prev.count : 0) + 1;
    const delay = AD_FAIL_BACKOFF_MS[Math.min(count - 1, AD_FAIL_BACKOFF_MS.length - 1)];
    state.adFailedUntil.set(uid, { until: Date.now() + delay, count });
    if (state.adFailedUntil.size > 500) {
      state.adFailedUntil.delete(state.adFailedUntil.keys().next().value);
    }
  }

  async function drainAutoBlockQueue() {
    if (state.adQueueRunning) return;
    state.adQueueRunning = true;
    const generation = state.adQueueGeneration;
    try {
      while (state.adQueue.length > 0) {
        if (generation !== state.adQueueGeneration) break;
        if (!state.config.autoBlockUnfollowedAds) {
          state.adQueue.length = 0;
          state.adQueuedIds.clear();
          break;
        }
        const curUidForWait = getLoggedInUserId();
        const waitMs = curUidForWait ? getAccountCooldownUntil(curUidForWait, 'block') - Date.now() : 0;
        if (waitMs > 0) {
          await new Promise((r) => setTimeout(r, Math.min(waitMs, 60_000)));
          continue; // re-check generation / config / remaining wait after sleeping
        }
        const job = state.adQueue.shift();
        if (!job) continue;
        state.adQueuedIds.delete(job.userId);
        if (state.blockedUserIds.has(job.userId) || state.unblockedInSession.has(job.userId)) {
          continue;
        }
        const currentUid = getLoggedInUserId();
        if (!currentUid || (job.accountUid && job.accountUid !== currentUid)) continue;
        const res = await executeBlockUser(job, 'auto_ad');
        if (res && res.isHardLock) {
          state.adQueue.length = 0;
          state.adQueuedIds.clear();
          break;
        }
        if (res && !res.ok && !res.isRateLimit && res.status !== 429) {
          noteAutoBlockFailure(job.userId);
        } else if (res && res.ok) {
          state.adFailedUntil.delete(job.userId);
        }
        if (state.adQueue.length > 0) {
          await new Promise((r) => setTimeout(r, 1400));
        }
      }
    } finally {
      state.adQueueRunning = false;
    }
    // An account switch may have happened mid-drain while new jobs were queued for the new
    // account; make sure they still get processed.
    if (state.adQueue.length > 0 && generation !== state.adQueueGeneration) drainAutoBlockQueue();
  }

  // =========================================================================
  // 4. Trusted-Types-Safe SVG / UI Helpers, Tooltip & Interactive Toast
  // =========================================================================
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svgIconTemplateCache = new Map();

  function normalizeSvgSize(sizePx, fallback = '18.75px') {
    if (typeof sizePx === 'number' && Number.isFinite(sizePx) && sizePx > 0) {
      return `${Math.round(sizePx * 100) / 100}px`;
    }
    if (typeof sizePx === 'string') {
      const trimmed = sizePx.trim();
      if (trimmed && /^\d+(?:\.\d+)?(?:px|em|rem)$/i.test(trimmed) && parseFloat(trimmed) > 0) {
        return trimmed;
      }
    }
    return fallback;
  }

  function createSvgIcon(pathD, sizePx) {
    const safeSize = normalizeSvgSize(sizePx, '18.75px');
    const cacheKey = `${Array.isArray(pathD) ? pathD.join('|') : pathD}::${safeSize}`;
    let tpl = svgIconTemplateCache.get(cacheKey);
    if (!tpl) {
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      svg.style.width = safeSize;
      svg.style.height = safeSize;
      svg.style.fill = 'currentColor';
      svg.style.display = 'block';
      svg.style.flexShrink = '0';
      const g = document.createElementNS(SVG_NS, 'g');
      const paths = Array.isArray(pathD) ? pathD : [pathD];
      for (const d of paths) {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', d);
        g.appendChild(path);
      }
      svg.appendChild(g);
      tpl = svg;
      svgIconTemplateCache.set(cacheKey, tpl);
    }
    return tpl.cloneNode(true);
  }

  const ICONS = {
    link: 'M18.36 5.64c-1.95-1.96-5.11-1.96-7.07 0L9.88 7.05 8.46 5.64l1.42-1.42c2.73-2.73 7.16-2.73 9.9 0 2.73 2.74 2.73 7.17 0 9.9l-1.42 1.42-1.41-1.42 1.41-1.41c1.96-1.96 1.96-5.12 0-7.07zm-2.12 3.53l-7.07 7.07-1.41-1.41 7.07-7.07 1.41 1.41zm-12.02.71l1.42-1.42 1.41 1.42-1.41 1.41c-1.96 1.96-1.96 5.12 0 7.07 1.95 1.96 5.11 1.96 7.07 0l1.41-1.41 1.42 1.41-1.42 1.42c-2.73 2.73-7.16 2.73-9.9 0-2.73-2.74-2.73-7.17 0-9.9z',
    download: 'M12 16.59l-5.7-5.7 1.41-1.42L11 12.76V3h2v9.76l3.29-3.29 1.41 1.42-5.7 5.7zM4 18h16v2H4v-2z',
    check: 'M9.64 18.952l-5.55-4.861 1.317-1.504 3.951 3.459 8.459-10.948L19.4 6.32 9.64 18.952z',
    block: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z',
    sliders: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    sidebar: 'M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v12h5V6H4zm7 0v12h9V6h-9z',
    sparkle: 'M12 2l2.1 6.2L20.5 10l-6.4 1.8L12 18l-2.1-6.2L3.5 10l6.4-1.8L12 2zm7 13l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3zM5 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z',
    profile: 'M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2c-3.33 0-10 1.67-10 5v2h20v-2c0-3.33-6.67-5-10-5z',
    tweets: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12zM6 10h8v2H6v-2zm0 4h12v2H6v-2z',
    users: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    shield: 'M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm6 9.09c0 4-2.55 7.7-6 8.83-3.45-1.13-6-4.82-6-8.83V6.31l6-2.12 6 2.12v4.78zM9.5 14.5l5-5-1.41-1.41-5 5L9.5 14.5z',
    clock: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z',
    search: 'M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z',
    close: 'M10.59 12L4.54 5.96l1.42-1.42L12 10.59l6.04-6.05 1.42 1.42L13.41 12l6.05 6.04-1.42 1.42L12 13.41l-6.04 6.05-1.42-1.42L10.59 12z',
    reply: 'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z',
    retweet: 'M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z',
    heart: 'M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
    heartFilled: 'M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
    views: 'M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z',
    bookmark: 'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z',
    bookmarkFilled: 'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z',
    share: 'M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z',
    verified: 'M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z',
    refresh: 'M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
    externalLink: 'M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7zm-2 16H5V5h7V3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7h-7z',
    play: 'M6.5 3.5L20.5 12 6.5 20.5V3.5z',
    pause: 'M6 4.75A.75.75 0 0 1 6.75 4h2.5a.75.75 0 0 1 .75.75v14.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1-.75-.75V4.75zm8 0a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75v14.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1-.75-.75V4.75z',
    volumeHigh: [
      'M16 1.2L6.71 7H3.5C2.12 7 1 8.12 1 9.5v5C1 15.88 2.12 17 3.5 17h3.21L16 22.8V1.2zM3 9.5c0-.28.22-.5.5-.5H6v6H3.5c-.28 0-.5-.22-.5-.5v-5zm5-.95l6-3.75v14.4l-6-3.75V8.55z',
      'M18.82 8.68a4.7 4.7 0 0 1 0 6.64l-1.27-1.27a2.9 2.9 0 0 0 0-4.1l1.27-1.27z',
      'M21.16 6.34a8 8 0 0 1 0 11.32l-1.28-1.28a6.2 6.2 0 0 0 0-8.76l1.28-1.28z',
    ],
    volumeLow: [
      'M16 1.2L6.71 7H3.5C2.12 7 1 8.12 1 9.5v5C1 15.88 2.12 17 3.5 17h3.21L16 22.8V1.2zM3 9.5c0-.28.22-.5.5-.5H6v6H3.5c-.28 0-.5-.22-.5-.5v-5zm5-.95l6-3.75v14.4l-6-3.75V8.55z',
      'M18.82 8.68a4.7 4.7 0 0 1 0 6.64l-1.27-1.27a2.9 2.9 0 0 0 0-4.1l1.27-1.27z',
    ],
    volumeMuted: 'M18 6.59V1.2L8.71 7H5.5C4.12 7 3 8.12 3 9.5v5C3 15.88 4.12 17 5.5 17h2.09l-2.3 2.29 1.42 1.42 15.5-15.5-1.42-1.42L18 6.59zm-8 8V8.55l6-3.75v3.79l-6 6zM5 9.5c0-.28.22-.5.5-.5H8v6H5.5c-.28 0-.5-.22-.5-.5v-5zm6.5 9.24l1.45-1.45L16 19.2V14l2 .02v8.78l-6.5-4.06z',
    settings: 'M10.54 1.75h2.92l1.57 2.36c.11.17.32.25.53.21l2.53-.59 2.17 2.17-.58 2.54c-.05.2.04.41.21.53l2.36 1.57v2.92l-2.36 1.57c-.17.12-.26.33-.21.53l.58 2.54-2.17 2.17-2.53-.59c-.21-.04-.42.04-.53.21l-1.57 2.36h-2.92l-1.58-2.36c-.11-.17-.32-.25-.52-.21l-2.54.59-2.17-2.17.58-2.54c.05-.2-.03-.41-.21-.53l-2.35-1.57v-2.92L4.1 8.97c.18-.12.26-.33.21-.53L3.73 5.9 5.9 3.73l2.54.59c.2.04.41-.04.52-.21l1.58-2.36zm1.07 2l-.98 1.47C10.05 6.08 9 6.5 7.99 6.27l-1.46-.34-.6.6.33 1.46c.24 1.01-.18 2.07-1.05 2.64l-1.46.98v.78l1.46.98c.87.57 1.29 1.63 1.05 2.64l-.33 1.46.6.6 1.46-.34c1.01-.23 2.06.19 2.64 1.05l.98 1.47h.78l.97-1.47c.58-.86 1.63-1.28 2.65-1.05l1.45.34.61-.6-.34-1.46c-.23-1.01.18-2.07 1.05-2.64l1.47-.98v-.78l-1.47-.98c-.87-.57-1.28-1.63-1.05-2.64l.34-1.46-.61-.6-1.45.34c-1.02.23-2.07-.19-2.65-1.05l-.97-1.47h-.78zM12 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5c.82 0 1.5-.67 1.5-1.5s-.68-1.5-1.5-1.5zM8.5 12c0-1.93 1.56-3.5 3.5-3.5 1.93 0 3.5 1.57 3.5 3.5s-1.57 3.5-3.5 3.5c-1.94 0-3.5-1.57-3.5-3.5z',
    fullscreen: 'M14 4h6v6h-2V7.41l-4.29 4.3-1.42-1.42L16.59 6H14V4zM10 20H4v-6h2v2.59l4.29-4.3 1.42 1.42L7.41 18H10v2z',
    exitFullscreen: 'M19.71 5.71L16.41 9H19v2h-6V5h2v2.59l3.29-3.3 1.42 1.42zM4.29 18.29L7.59 15H5v-2h6v6H9v-2.59l-3.29 3.3-1.42-1.42z',
    pip: 'M14 5h5c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2v-5h2v5h12V7h-5V5zM4.41 3L10 8.59V5h2v7H5v-2h3.59L3 4.41 4.41 3z',
  };

  let themePaletteCache = null;
  let themePaletteCacheAt = 0;
  let themeInvalidationObserver = null;
  let lastObservedRootFontSize = '';
  let cachedRootFontSizeKey = '';

  function getRootFontSizeKey() {
    try {
      const html = document.documentElement;
      if (!html) return '';
      const inlineFs = html.style && html.style.fontSize;
      if (inlineFs) return inlineFs;
      if (cachedRootFontSizeKey) return cachedRootFontSizeKey;
      cachedRootFontSizeKey = getComputedStyle(html).fontSize || '';
      return cachedRootFontSizeKey;
    } catch (_) {
      return '';
    }
  }

  function invalidateThemePalette(mutations) {
    const prevMode = themePaletteCache ? themePaletteCache.mode : '';
    themePaletteCache = null;
    cachedRootFontSizeKey = '';
    try {
      const nextDocLang = (document.documentElement && document.documentElement.getAttribute('lang')) || '';
      if (nextDocLang !== lastObservedDocLang) {
        lastObservedDocLang = nextDocLang;
        if ((state.config && state.config.language) === 'auto') {
          const nextLocale = detectUserLocale();
          if (nextLocale !== cachedActiveLocale && typeof onUiLanguageChanged === 'function') {
            onUiLanguageChanged();
          }
        }
      }
      const nextRootFs =
        (document.documentElement && document.documentElement.style && document.documentElement.style.fontSize) ||
        '';
      if (nextRootFs !== lastObservedRootFontSize) {
        lastObservedRootFontSize = nextRootFs;
        if (typeof layoutEpoch === 'number') layoutEpoch++;
        if (typeof actionBarMetricsCache !== 'undefined' && actionBarMetricsCache) {
          actionBarMetricsCache.clear();
        }
        if (typeof blockBtnStyleCache !== 'undefined') {
          blockBtnStyleCache = null;
        }
        if (typeof schedulePagePass === 'function') {
          schedulePagePass({ chrome: true });
        }
      }
      if (prevMode && Array.isArray(mutations)) {
        let maybeThemeAttrChanged = false;
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m && (m.target === document.body || m.attributeName === 'style')) {
            maybeThemeAttrChanged = true;
            break;
          }
        }
        if (
          maybeThemeAttrChanged &&
          typeof parseFollowRoute === 'function' &&
          parseFollowRoute() &&
          typeof scheduleFilterBarUpdate === 'function'
        ) {
          const nextTheme = getThemePalette();
          if (nextTheme && nextTheme.mode !== prevMode) {
            scheduleFilterBarUpdate();
          }
        }
      }
    } catch (_) {}
  }

  function ensureThemeInvalidationObserver() {
    if (themeInvalidationObserver || !document.body) return;
    try {
      lastObservedDocLang = (document.documentElement && document.documentElement.getAttribute('lang')) || '';
      lastObservedRootFontSize =
        (document.documentElement && document.documentElement.style && document.documentElement.style.fontSize) ||
        '';
      // X switches theme, Display font size & language by rewriting attributes on <html> and <body>.
      themeInvalidationObserver = new MutationObserver(invalidateThemePalette);
      themeInvalidationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['style', 'class', 'lang'],
      });
      themeInvalidationObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['style', 'class'],
      });
      // Drop any fallback palette computed before <body> existed
      themePaletteCache = null;
    } catch (_) {}
  }

  // getComputedStyle() on <body> forces style recalc; it used to run several times per frame.
  function getThemePalette() {
    ensureThemeInvalidationObserver();
    const now = Date.now();
    if (themePaletteCache && (themeInvalidationObserver || now - themePaletteCacheAt < 1000)) {
      return themePaletteCache;
    }
    themePaletteCache = computeThemePalette();
    themePaletteCacheAt = now;
    return themePaletteCache;
  }

  function computeThemePalette() {
    let bgStr = '';
    const bgTargets = [
      document.body,
      document.documentElement,
      document.getElementById('react-root'),
    ];
    for (const el of bgTargets) {
      if (!el) continue;
      try {
        const c = getComputedStyle(el).backgroundColor || '';
        const nums = c.match(/[\d.]+/g);
        if (!nums || nums.length < 3) continue;
        const alpha = nums.length >= 4 ? Number(nums[3]) : 1;
        if (alpha > 0.05) {
          bgStr = c;
          break;
        }
      } catch (_) {}
    }
    const m = (bgStr || 'rgb(0, 0, 0)').match(/\d+/g);
    const r = m ? Number(m[0]) : 0;
    const g = m ? Number(m[1]) : 0;
    const b = m ? Number(m[2]) : 0;
    const avg = (r + g + b) / 3;
    if (avg > 160) {
      return Object.freeze({
        mode: 'light',
        bg: '#ffffff',
        surface: '#f7f9f9',
        hover: 'rgba(15, 20, 25, 0.08)',
        border: 'rgb(239, 243, 244)',
        text: 'rgb(15, 20, 25)',
        muted: 'rgb(83, 100, 113)',
      });
    }
    if (b > 28) {
      return Object.freeze({
        mode: 'dim',
        bg: '#15202b',
        surface: '#1e2732',
        hover: 'rgba(247, 249, 249, 0.08)',
        border: 'rgb(56, 68, 77)',
        text: 'rgb(247, 249, 249)',
        muted: 'rgb(139, 152, 165)',
      });
    }
    return Object.freeze({
      mode: 'dark',
      bg: '#000000',
      surface: '#16181c',
      hover: 'rgba(231, 233, 234, 0.09)',
      border: 'rgb(47, 51, 54)',
      text: 'rgb(231, 233, 234)',
      muted: 'rgb(113, 118, 123)',
    });
  }

  // Pure-CSS pre-paint hiding rules (injected synchronously at document-start to prevent FOUC).
  // Keep :has() selectors in dedicated blocks so older engines without :has() never drop base rules.
  function buildEarlyHideCss() {
    return `
      /* Hide user-selected Tweet UI buttons (界面净化 -> 隐藏推文按钮) */
      html.xenh-hide-grok-explain [data-xenh-grok-explain="1"],
      html.xenh-hide-grok-explain article[data-testid="tweet"] button[aria-label="Grok 操作"],
      html.xenh-hide-grok-explain article[data-testid="tweet"] button[aria-label="Grok 動作"],
      html.xenh-hide-grok-explain article[data-testid="tweet"] button[aria-label="Grok actions" i],
      html.xenh-hide-grok-explain article[data-testid="tweet"] button[aria-label^="Grok" i],
      html.xenh-hide-grok-explain article[data-testid="tweet"] button[aria-label="解释这个帖子"],
      html.xenh-hide-grok-explain article[data-testid="tweet"] button[aria-label="解釋這則貼文"],
      html.xenh-hide-grok-explain article[data-testid="tweet"] button[aria-label="Explain this post" i],
      html.xenh-hide-btn-reply article[data-testid="tweet"] [role="group"] [data-xenh-tbtn="reply"],
      html.xenh-hide-btn-reply article[data-testid="tweet"] [role="group"] [data-testid="reply"],
      html.xenh-hide-btn-reply [role="dialog"] [role="group"] [data-xenh-tbtn="reply"],
      html.xenh-hide-btn-reply [role="dialog"] [role="group"] [data-testid="reply"],
      html.xenh-hide-btn-retweet article[data-testid="tweet"] [role="group"] [data-xenh-tbtn="retweet"],
      html.xenh-hide-btn-retweet article[data-testid="tweet"] [role="group"] [data-testid="retweet"],
      html.xenh-hide-btn-retweet article[data-testid="tweet"] [role="group"] [data-testid="unretweet"],
      html.xenh-hide-btn-retweet [role="dialog"] [role="group"] [data-xenh-tbtn="retweet"],
      html.xenh-hide-btn-retweet [role="dialog"] [role="group"] [data-testid="retweet"],
      html.xenh-hide-btn-retweet [role="dialog"] [role="group"] [data-testid="unretweet"],
      html.xenh-hide-btn-like article[data-testid="tweet"] [role="group"] [data-xenh-tbtn="like"],
      html.xenh-hide-btn-like article[data-testid="tweet"] [role="group"] [data-testid="like"],
      html.xenh-hide-btn-like article[data-testid="tweet"] [role="group"] [data-testid="unlike"],
      html.xenh-hide-btn-like [role="dialog"] [role="group"] [data-xenh-tbtn="like"],
      html.xenh-hide-btn-like [role="dialog"] [role="group"] [data-testid="like"],
      html.xenh-hide-btn-like [role="dialog"] [role="group"] [data-testid="unlike"],
      html.xenh-hide-btn-views article[data-testid="tweet"] [role="group"] [data-xenh-tbtn="views"],
      html.xenh-hide-btn-views article[data-testid="tweet"] [role="group"] a[href$="/analytics"],
      html.xenh-hide-btn-views article[data-testid="tweet"] [role="group"] a[href*="/analytics"],
      html.xenh-hide-btn-views article[data-testid="tweet"] [role="group"] [data-testid="analyticsButton"],
      html.xenh-hide-btn-views [role="dialog"] [role="group"] [data-xenh-tbtn="views"],
      html.xenh-hide-btn-views [role="dialog"] [role="group"] a[href$="/analytics"],
      html.xenh-hide-btn-views [role="dialog"] [role="group"] [data-testid="analyticsButton"],
      html.xenh-hide-btn-bookmark article[data-testid="tweet"] [role="group"] [data-xenh-tbtn="bookmark"],
      html.xenh-hide-btn-bookmark article[data-testid="tweet"] [role="group"] [data-testid="bookmark"],
      html.xenh-hide-btn-bookmark article[data-testid="tweet"] [role="group"] [data-testid="removeBookmark"],
      html.xenh-hide-btn-bookmark [role="dialog"] [role="group"] [data-xenh-tbtn="bookmark"],
      html.xenh-hide-btn-bookmark [role="dialog"] [role="group"] [data-testid="bookmark"],
      html.xenh-hide-btn-bookmark [role="dialog"] [role="group"] [data-testid="removeBookmark"],
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] [data-xenh-tbtn="share"],
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] button[aria-label="分享帖子"],
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] button[aria-label="分享貼文"],
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] button[aria-label="Share post" i],
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] button[aria-label="分享"],
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] button[aria-label="Share" i],
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] button[aria-label="ポストを共有"],
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] button[aria-label="게시물 공유하기"],
      html.xenh-hide-btn-share [role="dialog"] [role="group"] [data-xenh-tbtn="share"],
      html.xenh-hide-btn-share [role="dialog"] [role="group"] button[aria-label="分享帖子"],
      html.xenh-hide-btn-share [role="dialog"] [role="group"] button[aria-label="分享貼文"],
      html.xenh-hide-btn-share [role="dialog"] [role="group"] button[aria-label="分享"],
      html.xenh-hide-btn-share [role="dialog"] [role="group"] button[aria-label="Share post" i],
      html.xenh-hide-btn-share [role="dialog"] [role="group"] button[aria-label="Share" i],
      html.xenh-hide-btn-share [role="dialog"] [role="group"] button[aria-label="ポストを共有"],
      html.xenh-hide-btn-share [role="dialog"] [role="group"] button[aria-label="게시물 공유하기"] {
        display: none !important;
      }

      /* Pure-CSS :has() fallbacks for SVG-matched tweet buttons */
      html.xenh-hide-btn-share article[data-testid="tweet"] [role="group"] button:has(path[d^="M12 2.59l5.7 5.7"]),
      html.xenh-hide-btn-share [role="dialog"] [role="group"] button:has(path[d^="M12 2.59l5.7 5.7"]),
      html.xenh-hide-btn-views article[data-testid="tweet"] [role="group"] a:has(path[d^="M8.75 21V3"]),
      html.xenh-hide-btn-views article[data-testid="tweet"] [role="group"] button:has(path[d^="M8.75 21V3"]) {
        display: none !important;
      }

      /* Auto-show sensitive content: hide the lingering corner "Hide" pill on revealed media */
      html.xenh-auto-show-sensitive [data-xenh-sensitive-hide-btn="1"] {
        display: none !important;
      }

      /* Hide user-selected left sidebar navigation items (pre-paint CSS + JS fallback attribute) */
      html.xenh-hide-nav-entry #xenh-nav-entry,
      [data-xenh-nav-hidden="1"],
      html.xenh-hide-nav-home header[role="banner"] [data-testid="AppTabBar_Home_Link"],
      html.xenh-hide-nav-home header[role="banner"] nav a[href="/home"],
      html.xenh-hide-nav-explore header[role="banner"] [data-testid="AppTabBar_Explore_Link"],
      html.xenh-hide-nav-explore header[role="banner"] a[href="/explore"],
      html.xenh-hide-nav-notifications header[role="banner"] [data-testid="AppTabBar_Notifications_Link"],
      html.xenh-hide-nav-notifications header[role="banner"] a[href="/notifications"],
      html.xenh-hide-nav-connect_follow header[role="banner"] a[href="/i/connect_people"],
      html.xenh-hide-nav-connect_follow header[role="banner"] a[href^="/i/connect_people/"],
      html.xenh-hide-nav-messages header[role="banner"] [data-testid="AppTabBar_DirectMessage_Link"],
      html.xenh-hide-nav-messages header[role="banner"] a[href="/messages"],
      html.xenh-hide-nav-messages header[role="banner"] a[href="/i/chat"],
      html.xenh-hide-nav-messages header[role="banner"] a[href^="/i/chat/"],
      html.xenh-hide-nav-calls header[role="banner"] a[href="/i/calls"],
      html.xenh-hide-nav-calls header[role="banner"] a[href^="/i/calls/"],
      html.xenh-hide-nav-calls header[role="banner"] a[href$="/calls"],
      html.xenh-hide-nav-grok header[role="banner"] a[href="/i/grok"],
      html.xenh-hide-nav-grok header[role="banner"] nav [data-testid*="grok" i],
      html.xenh-hide-nav-bookmarks header[role="banner"] a[href="/i/bookmarks"],
      html.xenh-hide-nav-bookmarks header[role="banner"] nav [data-testid*="bookmark" i],
      html.xenh-hide-nav-history header[role="banner"] a[href="/i/history"],
      html.xenh-hide-nav-history header[role="banner"] nav [data-testid*="history" i],
      html.xenh-hide-nav-articles header[role="banner"] a[href="/i/articles"],
      html.xenh-hide-nav-articles header[role="banner"] a[href^="/i/articles/"],
      html.xenh-hide-nav-articles header[role="banner"] a[href$="/articles"],
      html.xenh-hide-nav-lists header[role="banner"] a[href="/i/lists"],
      html.xenh-hide-nav-lists header[role="banner"] a[href^="/i/lists/"],
      html.xenh-hide-nav-lists header[role="banner"] a[href$="/lists"],
      html.xenh-hide-nav-communities header[role="banner"] a[href="/i/communities"],
      html.xenh-hide-nav-communities header[role="banner"] a[href^="/i/communities/"],
      html.xenh-hide-nav-communities header[role="banner"] a[href$="/communities"],
      html.xenh-hide-nav-premium header[role="banner"] [data-testid="premium-signup-tab"],
      html.xenh-hide-nav-premium header[role="banner"] a[href="/i/premium_sign_up"],
      html.xenh-hide-nav-premium header[role="banner"] a[href^="/i/premium"],
      html.xenh-hide-nav-follow_requests header[role="banner"] a[href="/follower_requests"],
      html.xenh-hide-nav-follow_requests header[role="banner"] a[href="/follow_requests"],
      html.xenh-hide-nav-follow_requests header[role="banner"] a[href^="/i/follow_requests"],
      html.xenh-hide-nav-follow_requests header[role="banner"] a[href^="/i/follower_requests"],
      html.xenh-hide-nav-verified_orgs header[role="banner"] a[href="/i/verified-orgs-signup"],
      html.xenh-hide-nav-verified_orgs header[role="banner"] nav [data-testid*="verified_org" i],
      html.xenh-hide-nav-jobs header[role="banner"] a[href="/jobs"],
      html.xenh-hide-nav-jobs header[role="banner"] a[href="/i/jobs"],
      html.xenh-hide-nav-jobs header[role="banner"] nav [data-testid*="jobs" i],
      html.xenh-hide-nav-creator_studio header[role="banner"] a[href^="/i/creator"],
      html.xenh-hide-nav-creator_studio header[role="banner"] a[href^="/i/monetization"],
      html.xenh-hide-nav-creator_studio header[role="banner"] a[href$="/creator_studio"],
      html.xenh-hide-nav-creator_studio header[role="banner"] a[href$="/creator"],
      html.xenh-hide-nav-profile header[role="banner"] [data-testid="AppTabBar_Profile_Link"],
      html.xenh-hide-nav-more header[role="banner"] [data-testid="AppTabBar_More_Menu"] {
        display: none !important;
      }

      /* Hide user-selected right sidebar modules, promotions & floating drawers */
      [data-testid="sidebarColumn"] [data-xenh-right-hidden="1"],
      html.xenh-hide-trend-ads [data-xenh-trend-ad="1"],
      html.xenh-hide-profile-verify-upsell [data-xenh-profile-upsell="1"],
      html.xenh-hide-grok-drawer [data-testid="GrokDrawer"],
      html.xenh-hide-right-premium_upsell [data-testid="sidebarColumn"] [data-testid="super-upsell-UpsellCardRenderProperties"],
      html.xenh-hide-right-todays_news [data-testid="sidebarColumn"] [data-testid="news_sidebar"],
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="推荐关注"],
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="推薦跟隨"],
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="你可能喜欢"],
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="你可能也會喜歡"],
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="Who to follow" i],
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="You might like" i],
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="おすすめユーザー"],
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="팔로우 추천"],
      html.xenh-hide-right-relevant_people [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="相关用户"],
      html.xenh-hide-right-relevant_people [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="相關使用者"],
      html.xenh-hide-right-relevant_people [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="Relevant people" i],
      html.xenh-hide-right-relevant_people [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="関連性の高いアカウント"],
      html.xenh-hide-right-relevant_people [data-testid="sidebarColumn"] aside[role="complementary"][aria-label="관련 있는 사용자"] {
        display: none !important;
      }
      html.xenh-hide-chat-drawer [data-testid="chat-drawer-root"],
      html.xenh-hide-chat-drawer [data-testid="DMDrawer"] {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* Separate :has() block for right sidebar cards & promoted trends */
      html.xenh-hide-right-premium_upsell [data-testid="sidebarColumn"] aside[role="complementary"]:has(a[href^="/i/premium"]),
      html.xenh-hide-right-grok_upsell [data-testid="sidebarColumn"] aside[role="complementary"]:has(a[href^="https://grok.com"], a[href^="/i/grok"]),
      html.xenh-hide-right-todays_news [data-testid="sidebarColumn"] section:has([data-testid="news_sidebar"]),
      html.xenh-hide-right-todays_news [data-testid="sidebarColumn"] aside[role="complementary"]:has([data-testid="news_sidebar"]),
      html.xenh-hide-right-live_on_x [data-testid="sidebarColumn"] aside[role="complementary"]:has(a[href^="/i/broadcasts/"], a[href^="/i/spaces/"]),
      html.xenh-hide-right-live_on_x [data-testid="sidebarColumn"] section:has(a[href^="/i/broadcasts/"], a[href^="/i/spaces/"]):not(:has([data-testid="trend"])),
      html.xenh-hide-right-whats_happening [data-testid="sidebarColumn"] section:has([data-testid="trend"]),
      html.xenh-hide-right-whats_happening [data-testid="sidebarColumn"] section:has([aria-label*="趋势" i], [aria-label*="趨勢" i], [aria-label*="Trending" i], [aria-label*="トレンド" i], [aria-label*="트렌드" i]),
      html.xenh-hide-right-who_to_follow [data-testid="sidebarColumn"] aside[role="complementary"]:has(a[href^="/i/connect_people"], a[href^="/i/follow_people"]),
      html.xenh-hide-trend-ads [data-testid="sidebarColumn"] [data-testid="trend"]:has(path[d^="M19.498 3h-15"]),
      html.xenh-hide-trend-ads [data-testid="sidebarColumn"] [data-testid="cellInnerDiv"]:has([data-testid="trend"] path[d^="M19.498 3h-15"]) {
        display: none !important;
      }

      /* Seamless Collapse inside X's Virtualized List (Follow filter + Blocked tweets) */
      html:not(.xenh-follow-pump-active) [data-testid="cellInnerDiv"].xenh-collapsed-cell > div,
      [data-testid="cellInnerDiv"].xenh-blocked-tweet-cell > div {
        height: 0 !important;
        min-height: 0 !important;
        max-height: 0 !important;
        overflow: hidden !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
        margin-top: 0 !important;
        margin-bottom: 0 !important;
        border-width: 0 !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      /* Keep :has() in a separate rule so older Firefox (<121 / ESR 115) never drops the fallback above */
      html.xenh-hide-following-active:not(.xenh-follow-pump-active) [data-testid="primaryColumn"] [data-testid="cellInnerDiv"]:not(.xenh-keep-newly-followed):has([data-testid="UserCell"] button[data-testid$="-unfollow"]) > div,
      html.xenh-hide-following-active:not(.xenh-follow-pump-active) [data-testid="primaryColumn"] [data-testid="cellInnerDiv"]:not(.xenh-keep-newly-followed):has([data-testid="UserCell"] button[data-testid$="-cancel"]) > div {
        height: 0 !important;
        min-height: 0 !important;
        max-height: 0 !important;
        overflow: hidden !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
        margin-top: 0 !important;
        margin-bottom: 0 !important;
        border-width: 0 !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      html.xenh-hide-following-active [data-testid="primaryColumn"] section {
        overflow-anchor: none;
      }
    `;
  }

  function injectStyles() {
    const css = `
      ${buildEarlyHideCss()}
      /* Feature 1 & Media Download: Tweet Action Bar Copy Link & Download Buttons (Rightmost) */
      .xenh-copy-wrap,
      .xenh-dl-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-left: 10px;
        margin-right: 0;
        flex-shrink: 0;
      }
      .xenh-copy-wrap.xenh-copy-detail,
      .xenh-dl-wrap.xenh-dl-detail {
        margin-left: 14px;
      }
      @media (max-width: 500px) {
        .xenh-copy-wrap,
        .xenh-dl-wrap {
          margin-left: 6px;
        }
        .xenh-copy-wrap.xenh-copy-detail,
        .xenh-dl-wrap.xenh-dl-detail {
          margin-left: 8px;
        }
      }
      .xenh-copy-btn,
      .xenh-dl-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 8px;
        margin: -8px;
        border: 0;
        border-radius: 9999px;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        box-sizing: content-box;
        min-width: 0;
        min-height: 0;
        flex-shrink: 0;
        font: inherit;
        cursor: pointer;
        outline: none;
        color: var(--xenh-icon-color, rgb(113, 118, 123));
        transition: color 0.18s ease, background-color 0.18s ease, opacity 0.18s ease;
        line-height: 1;
      }
      .xenh-copy-btn:hover,
      .xenh-dl-btn:hover {
        color: rgb(29, 155, 240);
        background-color: rgba(29, 155, 240, 0.1);
      }
      .xenh-copy-btn.xenh-copied,
      .xenh-dl-btn.xenh-downloaded,
      .xenh-plikes-act-btn.xenh-downloaded,
      .xenh-plikes-lb-btn.xenh-downloaded {
        color: rgb(0, 186, 124) !important;
        background-color: rgba(0, 186, 124, 0.12);
      }
      .xenh-plikes-lb-btn.xenh-downloaded {
        background-color: rgba(0, 186, 124, 0.25);
      }
      .xenh-dl-btn.xenh-busy {
        opacity: 0.45;
        pointer-events: none;
      }

      /* Feature 4: Tweet Top-Right Quick Block Button */
      .xenh-block-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-right: 8px;
        flex-shrink: 0;
      }
      .xenh-block-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 8px;
        margin: -8px;
        border: 0;
        border-radius: 9999px;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        box-sizing: content-box;
        min-width: 0;
        min-height: 0;
        flex-shrink: 0;
        font: inherit;
        cursor: pointer;
        outline: none;
        color: var(--xenh-icon-color, rgb(113, 118, 123));
        transition: color 0.18s ease, background-color 0.18s ease, opacity 0.18s ease;
        line-height: 1;
      }
      .xenh-block-btn:hover {
        color: rgb(244, 33, 46);
        background-color: rgba(244, 33, 46, 0.12);
      }
      .xenh-block-btn.xenh-blocked {
        color: rgb(244, 33, 46) !important;
      }
      .xenh-copy-btn svg,
      .xenh-dl-btn svg,
      .xenh-block-btn svg {
        pointer-events: none;
        flex-shrink: 0;
      }
      .xenh-block-btn.xenh-busy {
        opacity: 0.45;
        pointer-events: none;
      }

      /* (Early UI hiding & virtualized collapse rules live in buildEarlyHideCss() above) */

      /* Feature 2: Follow Filter & Search Bar (Header-Inline on Desktop, Tab-Below Fallback on Narrow) */
      [data-xenh-follow-title-slot="1"] {
        flex: 0 1 auto !important;
        min-width: 72px !important;
        max-width: 145px !important;
        overflow: hidden !important;
      }
      [data-xenh-follow-title-slot="1"] > * {
        max-width: 100%;
        min-width: 0;
      }
      [data-xenh-follow-empty-spacer="1"] {
        display: none !important;
      }
      #xenh-follow-filter-host {
        box-sizing: border-box;
      }
      #xenh-follow-filter-host.is-inline {
        flex: 1 1 auto;
        min-width: 0;
        margin-left: 12px;
        display: flex;
        align-items: center;
        align-self: center;
      }
      #xenh-follow-filter-host.is-inline.has-trailing-native {
        margin-right: 8px;
      }
      #xenh-follow-filter-host.is-fallback {
        width: 100%;
      }
      #xenh-follow-filter-bar {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 8px;
        width: 100%;
        min-width: 0;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 13px;
        line-height: 1.3;
        color: var(--xenh-text-color, rgb(231, 233, 234));
        box-sizing: border-box;
        user-select: none;
      }
      #xenh-follow-filter-host.is-inline #xenh-follow-filter-bar {
        padding: 0;
        border-bottom: 0;
        flex-wrap: nowrap;
      }
      #xenh-follow-filter-host.is-fallback #xenh-follow-filter-bar {
        padding: 8px 14px;
        border-bottom: 1px solid var(--xenh-border-color, rgb(47, 51, 54));
        flex-wrap: wrap;
      }
      .xenh-filter-left {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }
      #xenh-follow-search-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        flex: 1 1 120px;
        min-width: 100px;
        height: 32px;
        padding: 0 8px 0 10px;
        border-radius: 9999px;
        border: 1px solid var(--xenh-ctrl-border-color, var(--xenh-border-color, rgb(47, 51, 54)));
        background: var(--xenh-surface-color, rgba(32, 35, 39, 0.72));
        box-sizing: border-box;
        gap: 5px;
        transition: border-color 0.15s ease, background-color 0.15s ease;
      }
      #xenh-follow-search-wrap:focus-within {
        border-color: rgb(29, 155, 240);
        background: var(--xenh-bg-color, #000000);
      }
      .xenh-fsearch-icon {
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        pointer-events: none;
      }
      #xenh-follow-search-wrap:focus-within .xenh-fsearch-icon {
        color: rgb(29, 155, 240);
      }
      #xenh-follow-search-input {
        flex: 1 1 auto;
        min-width: 0;
        width: 100%;
        height: 100%;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--xenh-text-color, rgb(231, 233, 234));
        font-family: inherit;
        font-size: 12.5px;
        line-height: 1;
        padding: 0;
        margin: 0;
      }
      #xenh-follow-search-input::placeholder {
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        opacity: 0.9;
      }
      #xenh-follow-search-clear {
        display: none;
        align-items: center;
        justify-content: center;
        width: 17px;
        height: 17px;
        border: 0;
        border-radius: 9999px;
        padding: 0;
        appearance: none;
        -webkit-appearance: none;
        background: rgb(29, 155, 240);
        color: #ffffff;
        cursor: pointer;
        flex-shrink: 0;
        transition: opacity 0.15s ease;
      }
      #xenh-follow-search-clear svg {
        pointer-events: none;
        flex-shrink: 0;
      }
      #xenh-follow-search-clear.is-visible {
        display: inline-flex;
      }
      #xenh-follow-search-clear:hover {
        opacity: 0.85;
      }
      [data-xenh-search-hidden="1"] {
        height: 0 !important;
        min-height: 0 !important;
        max-height: 0 !important;
        overflow: hidden !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
      }
      [data-xenh-native-pump="1"] {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      #xenh-follow-search-results {
        width: 100%;
        box-sizing: border-box;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        color: var(--xenh-text-color, rgb(231, 233, 234));
      }
      #xenh-follow-search-results.xenh-fsearch-pump-pinned {
        position: fixed;
        bottom: 0;
        z-index: 15;
        overflow-y: auto;
        overscroll-behavior: contain;
        background: var(--xenh-bg-color, #000000);
        box-sizing: border-box;
      }
      .xenh-fsearch-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        padding: 8px 16px;
        font-size: 12px;
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        border-bottom: 1px solid var(--xenh-border-color, rgb(47, 51, 54));
        background: var(--xenh-surface-color, rgba(22, 24, 28, 0.55));
      }
      .xenh-fsearch-bar-actions {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .xenh-fsearch-empty {
        padding: 28px 16px;
        text-align: center;
        font-size: 13px;
        line-height: 1.5;
        color: var(--xenh-muted-color, rgb(113, 118, 123));
      }
      .xenh-fsearch-row {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 12px 16px;
        border-bottom: 1px solid var(--xenh-border-color, rgb(47, 51, 54));
        transition: background-color 0.15s ease;
        box-sizing: border-box;
      }
      .xenh-fsearch-row:hover {
        background: var(--xenh-hover-color, rgba(231, 233, 234, 0.04));
      }
      .xenh-fsearch-avatar-link {
        width: 40px;
        height: 40px;
        border-radius: 9999px;
        overflow: hidden;
        flex-shrink: 0;
        background: var(--xenh-surface-color, rgb(32, 35, 39));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        text-decoration: none;
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        font-weight: 700;
        font-size: 15px;
      }
      .xenh-fsearch-avatar {
        width: 40px;
        height: 40px;
        object-fit: cover;
        display: block;
      }
      .xenh-fsearch-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .xenh-fsearch-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .xenh-fsearch-id {
        min-width: 0;
        flex: 1 1 auto;
      }
      .xenh-fsearch-name-link {
        display: inline-block;
        max-width: 100%;
        color: var(--xenh-text-color, rgb(231, 233, 234));
        font-size: 15px;
        font-weight: 700;
        line-height: 20px;
        text-decoration: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        vertical-align: bottom;
      }
      .xenh-fsearch-name-link:hover {
        text-decoration: underline;
      }
      .xenh-fsearch-sub {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        font-size: 14px;
        line-height: 18px;
        color: var(--xenh-muted-color, rgb(113, 118, 123));
      }
      .xenh-fsearch-handle-link {
        color: inherit;
        text-decoration: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }
      .xenh-fsearch-handle-link:hover {
        text-decoration: underline;
      }
      .xenh-fsearch-tag {
        display: inline-flex;
        align-items: center;
        padding: 1px 5px;
        border-radius: 4px;
        background: var(--xenh-surface-color, rgb(32, 35, 39));
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        font-size: 11px;
        font-weight: 500;
        line-height: 14px;
      }
      .xenh-fsearch-bio {
        margin-top: 4px;
        font-size: 14px;
        line-height: 19px;
        color: var(--xenh-text-color, rgb(231, 233, 234));
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        word-break: break-word;
      }
      .xenh-fsearch-hl {
        background: rgba(29, 155, 240, 0.28);
        color: inherit;
        border-radius: 3px;
        padding: 0 1px;
      }
      .xenh-fsearch-follow-btn {
        flex-shrink: 0;
        min-height: 32px;
        padding: 0 16px;
        border-radius: 9999px;
        appearance: none;
        -webkit-appearance: none;
        font-family: inherit;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid transparent;
        background: var(--xenh-text-color, rgb(239, 243, 244));
        color: var(--xenh-bg-color, rgb(15, 20, 25));
        transition: opacity 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        white-space: nowrap;
      }
      .xenh-fsearch-follow-btn:hover {
        opacity: 0.88;
      }
      .xenh-fsearch-follow-btn.is-following {
        background: transparent;
        color: var(--xenh-text-color, rgb(231, 233, 234));
        border-color: var(--xenh-border-color, rgb(83, 100, 113));
      }
      .xenh-fsearch-follow-btn.is-following:hover {
        border-color: rgba(244, 33, 46, 0.55);
        background: rgba(244, 33, 46, 0.1);
        color: rgb(244, 33, 46);
        opacity: 1;
      }
      .xenh-fsearch-follow-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .xenh-filter-chip {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 30px;
        padding: 0 10px;
        border-radius: 9999px;
        border: 1px solid var(--xenh-ctrl-border-color, var(--xenh-border-color, rgb(47, 51, 54)));
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        line-height: 1;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
      }
      .xenh-filter-chip:hover {
        background: var(--xenh-hover-color, rgba(231, 233, 234, 0.08));
        color: var(--xenh-text-color, rgb(231, 233, 234));
      }
      .xenh-filter-chip.is-on {
        border-color: rgba(29, 155, 240, 0.55);
        background: rgba(29, 155, 240, 0.14);
        color: rgb(29, 155, 240);
      }
      .xenh-filter-chip.is-on:hover {
        background: rgba(29, 155, 240, 0.22);
      }
      .xenh-filter-chip-check {
        display: none;
        align-items: center;
        flex-shrink: 0;
        pointer-events: none;
      }
      .xenh-filter-chip.is-on .xenh-filter-chip-check {
        display: inline-flex;
      }
      .xenh-switch {
        position: relative;
        width: 36px;
        height: 20px;
        border-radius: 9999px;
        background: rgba(113, 118, 123, 0.45);
        transition: background-color 0.18s ease;
        flex-shrink: 0;
      }
      .xenh-switch::after {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #ffffff;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
        transition: transform 0.18s ease;
      }
      .xenh-switch.is-on {
        background: rgb(29, 155, 240);
      }
      .xenh-switch.is-on::after {
        transform: translateX(16px);
      }
      .xenh-filter-right {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        flex-shrink: 0;
      }
      .xenh-pill-btn {
        border: 1px solid var(--xenh-border-color, rgb(47, 51, 54));
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        color: rgb(29, 155, 240);
        border-radius: 9999px;
        padding: 2px 9px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        line-height: 1.5;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background-color 0.15s ease;
      }
      .xenh-pill-btn:hover {
        background: rgba(29, 155, 240, 0.12);
      }
      .xenh-badge-unlocked {
        display: inline-flex;
        align-items: center;
        padding: 2px 7px;
        border-radius: 9999px;
        background: rgba(0, 186, 124, 0.14);
        color: rgb(0, 186, 124);
        font-weight: 600;
        font-size: 11px;
        line-height: 1.4;
        white-space: nowrap;
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }
      .xenh-badge-unlocked.is-loaded {
        background: rgba(113, 118, 123, 0.18);
        color: var(--xenh-muted-color, rgb(113, 118, 123));
      }
      #xenh-follow-subbar-host {
        width: 100%;
        box-sizing: border-box;
      }
      #xenh-follow-new-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 14px;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 12px;
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        background: var(--xenh-hover-color, rgba(231, 233, 234, 0.05));
        border-bottom: 1px solid var(--xenh-border-color, rgb(47, 51, 54));
        box-sizing: border-box;
      }
      #xenh-all-hidden-banner {
        padding: 10px 16px;
        text-align: center;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 13px;
        color: var(--xenh-muted-color, rgb(113, 118, 123));
        border-bottom: 1px solid var(--xenh-border-color, rgb(47, 51, 54));
      }

      /* (Sidebar, right-sidebar, promotion & drawer hiding rules live in buildEarlyHideCss() above) */

      /* Feature 6: Flattened Profile Media Tabs & Restored Inline Profile Likes Tab */
      [role="tablist"] [data-xenh-media-orig="1"],
      [role="tablist"] [data-xenh-likes-orig="1"] {
        display: none !important;
      }
      /* Collapse native timeline section WITHOUT display:none so X's ResizeObserver never resets
         virtualized cellInnerDiv heights / translateY(0px) and causes tweets to overlap on return */
      [data-xenh-likes-hidden-section="1"] {
        height: 0 !important;
        min-height: 0 !important;
        max-height: 0 !important;
        overflow: hidden !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
      }
      [role="tablist"] [data-xenh-media-tab] [role="tab"].xenh-cloned-tab,
      [role="tablist"] [data-xenh-media-tab][role="tab"].xenh-cloned-tab,
      [role="tablist"] [data-xenh-likes-tab] [role="tab"].xenh-cloned-tab,
      [role="tablist"] [data-xenh-likes-tab][role="tab"].xenh-cloned-tab {
        transition: background-color 0.2s ease;
      }
      [role="tablist"] [data-xenh-media-tab] [role="tab"].xenh-cloned-tab:hover,
      [role="tablist"] [data-xenh-media-tab][role="tab"].xenh-cloned-tab:hover,
      [role="tablist"] [data-xenh-likes-tab] [role="tab"].xenh-cloned-tab:hover,
      [role="tablist"] [data-xenh-likes-tab][role="tab"].xenh-cloned-tab:hover {
        background-color: var(--xenh-tab-hover, rgba(231, 233, 234, 0.1)) !important;
      }
      [role="tablist"].xenh-likes-view-active [role="tab"]:not(.xenh-likes-tab-link) [data-xenh-muted-indicator="1"] {
        opacity: 0 !important;
      }
      [role="tablist"].xenh-likes-view-active [role="tab"]:not(.xenh-likes-tab-link)[aria-selected="true"] span {
        font-weight: 500 !important;
        color: var(--xenh-tab-muted-color, rgb(113, 118, 123)) !important;
      }
      .xenh-media-tab-fallback-indicator {
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 100%;
        min-width: 56px;
        height: 4px;
        border-radius: 9999px;
        background-color: rgb(29, 155, 240);
      }

      /* Inline Profile Likes Feed (Native-Fidelity Timeline, Transparent Background) */
      #xenh-profile-likes-feed {
        width: 100%;
        min-height: 60vh;
        box-sizing: border-box;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        color: var(--xenh-text, rgb(231, 233, 234));
        background: transparent !important;
      }
      .xenh-twemoji {
        display: inline-block;
        height: 1.2em;
        width: 1.2em;
        margin: 0 0.075em;
        vertical-align: -20%;
        pointer-events: none;
        user-select: text;
      }
      .xenh-plikes-mini-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: transparent;
        color: var(--xenh-muted, rgb(113, 118, 123));
        border-radius: 9999px;
        padding: 3px 10px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        text-decoration: none;
        transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .xenh-plikes-mini-btn:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.08));
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-plikes-mini-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .xenh-plikes-card {
        display: flex;
        flex-direction: column;
        padding: 12px 16px;
        border-bottom: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: transparent;
        cursor: pointer;
        transition: background-color 0.15s ease;
        box-sizing: border-box;
      }
      .xenh-plikes-card:hover {
        background: var(--xenh-card-hover, rgba(231, 233, 234, 0.03));
      }
      .xenh-plikes-rt-banner {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 4px 28px;
        font-size: 13px;
        font-weight: 700;
        line-height: 16px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-plikes-row {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .xenh-plikes-avatar-link {
        width: 40px;
        height: 40px;
        border-radius: 9999px;
        overflow: hidden;
        flex-shrink: 0;
        background: rgba(113, 118, 123, 0.2);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        text-decoration: none;
        color: var(--xenh-muted, rgb(113, 118, 123));
        font-weight: 700;
        font-size: 15px;
      }
      .xenh-plikes-avatar {
        width: 40px;
        height: 40px;
        object-fit: cover;
        display: block;
      }
      .xenh-plikes-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .xenh-plikes-head {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: nowrap;
        min-width: 0;
        line-height: 20px;
        font-size: 15px;
      }
      .xenh-plikes-name {
        font-weight: 700;
        color: var(--xenh-text, rgb(231, 233, 234));
        text-decoration: none;
        min-width: 0;
        flex: 0 1 auto;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .xenh-plikes-name:hover {
        text-decoration: underline;
      }
      .xenh-plikes-verified {
        display: inline-flex;
        align-items: center;
        color: rgb(29, 155, 240);
        flex-shrink: 0;
        margin-left: -2px;
      }
      .xenh-plikes-verified.is-gold {
        color: rgb(232, 185, 49);
      }
      .xenh-plikes-verified.is-gray {
        color: rgb(130, 154, 171);
      }
      .xenh-plikes-handle {
        color: var(--xenh-muted, rgb(113, 118, 123));
        font-size: 15px;
        font-weight: 400;
        text-decoration: none;
        min-width: 0;
        flex: 0 1 auto;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .xenh-plikes-dot,
      .xenh-plikes-time {
        color: var(--xenh-muted, rgb(113, 118, 123));
        font-size: 15px;
        font-weight: 400;
        text-decoration: none;
        flex-shrink: 0;
        white-space: nowrap;
      }
      .xenh-plikes-time:hover {
        text-decoration: underline;
      }
      .xenh-plikes-replying {
        margin-top: 2px;
        font-size: 15px;
        line-height: 20px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-plikes-replying a {
        color: rgb(29, 155, 240);
        text-decoration: none;
      }
      .xenh-plikes-replying a:hover {
        text-decoration: underline;
      }
      .xenh-plikes-text {
        margin-top: 2px;
        font-size: 15px;
        line-height: 20px;
        white-space: pre-wrap;
        word-break: break-word;
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-plikes-text a {
        color: rgb(29, 155, 240);
        text-decoration: none;
      }
      .xenh-plikes-text a:hover {
        text-decoration: underline;
      }
      .xenh-plikes-media-grid {
        margin-top: 12px;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        display: grid;
        gap: 2px;
        background: transparent;
        box-sizing: border-box;
      }
      .xenh-plikes-media-grid.count-1 {
        display: inline-block;
        width: auto;
        max-width: 100%;
        line-height: 0;
        vertical-align: top;
      }
      .xenh-plikes-media-grid.count-1.is-wide-video {
        display: block;
        width: 100%;
      }
      .xenh-plikes-media-grid.count-2,
      .xenh-plikes-media-grid.count-3,
      .xenh-plikes-media-grid.count-4 {
        width: 100%;
        aspect-ratio: 16 / 9;
      }
      .xenh-plikes-media-grid.count-2 {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr;
      }
      .xenh-plikes-media-grid.count-3 {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
      }
      .xenh-plikes-media-grid.count-3 .xenh-plikes-media-cell:first-child {
        grid-row: span 2;
      }
      .xenh-plikes-media-grid.count-4 {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
      }
      .xenh-plikes-media-cell {
        position: relative;
        overflow: hidden;
        background: transparent;
        min-height: 0;
        width: 100%;
        height: 100%;
      }
      .xenh-plikes-media-grid.count-1 .xenh-plikes-media-cell {
        width: auto;
        height: auto;
        max-width: 100%;
        max-height: 510px;
        line-height: 0;
      }
      .xenh-plikes-media-grid.count-1 .xenh-plikes-media-cell.is-tall-portrait {
        aspect-ratio: 3 / 4;
        height: 510px;
        max-height: 510px;
        max-width: 100%;
      }
      .xenh-plikes-media-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        cursor: zoom-in;
      }
      .xenh-plikes-media-grid.count-1 .xenh-plikes-media-img {
        width: auto;
        height: auto;
        max-width: 100%;
        max-height: 510px;
        object-fit: cover;
        background: transparent;
      }
      .xenh-plikes-media-grid.count-1 .xenh-plikes-media-cell.is-tall-portrait .xenh-plikes-media-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .xenh-plikes-media-grid.count-1.is-wide-video .xenh-plikes-media-cell {
        width: 100%;
        max-height: 510px;
      }
      .xenh-plikes-vplayer {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        background: #000000;
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
        outline: none;
        line-height: normal;
      }
      .xenh-plikes-vplayer::backdrop {
        background: #000000;
      }
      .xenh-plikes-video {
        width: 100%;
        height: 100%;
        max-width: 100%;
        max-height: 100%;
        display: block;
        background: #000000;
        object-fit: contain;
        cursor: pointer;
      }
      .xenh-plikes-media-grid.count-2 .xenh-plikes-video,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-video,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-video {
        object-fit: cover;
      }
      .xenh-plikes-vposter {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        background: #000000;
        pointer-events: none;
        z-index: 1;
        transition: opacity 0.14s ease;
      }
      .xenh-plikes-media-grid.count-2 .xenh-plikes-vposter,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-vposter,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-vposter {
        object-fit: cover;
      }
      .xenh-plikes-vplayer.is-ready .xenh-plikes-vposter {
        opacity: 0;
      }
      .xenh-plikes-vcenter {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        z-index: 2;
        transition: opacity 0.16s ease;
      }
      .xenh-plikes-vplay-badge {
        width: 60px;
        height: 60px;
        border-radius: 9999px;
        background: rgba(15, 20, 25, 0.56);
        border: none;
        color: rgba(255, 255, 255, 0.94);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.14s ease, opacity 0.14s ease, background 0.14s ease;
      }
      .xenh-plikes-vplay-badge svg {
        margin-left: 2px;
      }
      .xenh-plikes-vplayer:hover .xenh-plikes-vplay-badge {
        background: rgba(15, 20, 25, 0.72);
      }
      .xenh-plikes-vplayer.is-playing .xenh-plikes-vplay-badge,
      .xenh-plikes-vplayer.is-loading .xenh-plikes-vplay-badge {
        opacity: 0;
        transform: scale(0.88);
      }
      .xenh-plikes-vspin {
        position: absolute;
        width: 34px;
        height: 34px;
        border-radius: 9999px;
        border: 3px solid rgba(255, 255, 255, 0.28);
        border-top-color: rgb(29, 155, 240);
        animation: xenh-spin 0.72s linear infinite;
        opacity: 0;
        transition: opacity 0.12s ease;
      }
      .xenh-plikes-vplayer.is-loading .xenh-plikes-vspin {
        opacity: 1;
      }
      .xenh-plikes-vbar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 5;
        padding: 22px 8px 6px;
        background: linear-gradient(to top, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.34) 60%, transparent 100%);
        color: #ffffff;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.16s ease;
      }
      .xenh-plikes-vplayer.is-controls-visible .xenh-plikes-vbar,
      .xenh-plikes-vplayer.is-seeking .xenh-plikes-vbar,
      .xenh-plikes-vplayer.is-vol-dragging .xenh-plikes-vbar,
      .xenh-plikes-vplayer.is-menu-open .xenh-plikes-vbar {
        opacity: 1;
        pointer-events: auto;
      }
      .xenh-plikes-vprog {
        position: relative;
        height: 14px;
        margin: 0 4px 2px;
        display: flex;
        align-items: center;
        cursor: pointer;
        touch-action: none;
      }
      .xenh-plikes-vprog-track {
        position: relative;
        width: 100%;
        height: 3px;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.3);
        transition: height 0.12s ease;
      }
      .xenh-plikes-vprog:hover .xenh-plikes-vprog-track,
      .xenh-plikes-vplayer.is-seeking .xenh-plikes-vprog-track {
        height: 5px;
      }
      .xenh-plikes-vprog-buf {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 0%;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.44);
      }
      .xenh-plikes-vprog-fill {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 0%;
        border-radius: 9999px;
        background: #ffffff;
      }
      .xenh-plikes-vprog-thumb {
        position: absolute;
        top: 50%;
        left: 0%;
        width: 12px;
        height: 12px;
        border-radius: 9999px;
        background: #ffffff;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.48);
        transform: translate(-50%, -50%) scale(0);
        transition: transform 0.12s ease;
        pointer-events: none;
      }
      .xenh-plikes-vprog:hover .xenh-plikes-vprog-thumb,
      .xenh-plikes-vplayer.is-seeking .xenh-plikes-vprog-thumb {
        transform: translate(-50%, -50%) scale(1);
      }
      .xenh-plikes-vprog-tip {
        position: absolute;
        bottom: calc(100% + 4px);
        left: 0%;
        transform: translateX(-50%);
        padding: 2px 6px;
        border-radius: 4px;
        background: rgba(15, 20, 25, 0.88);
        color: #ffffff;
        font-size: 11px;
        font-weight: 600;
        line-height: 15px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.1s ease;
        z-index: 6;
      }
      .xenh-plikes-vprog:hover .xenh-plikes-vprog-tip.has-time,
      .xenh-plikes-vplayer.is-seeking .xenh-plikes-vprog-tip.has-time {
        opacity: 1;
      }
      .xenh-plikes-vrow {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        min-height: 32px;
      }
      .xenh-plikes-vgroup {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-width: 0;
      }
      .xenh-plikes-vbtn {
        appearance: none;
        border: none;
        background: transparent;
        color: #ffffff;
        width: 32px;
        height: 32px;
        padding: 0;
        border-radius: 9999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        outline: none;
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
        transition: background 0.14s ease, transform 0.1s ease;
      }
      .xenh-plikes-vbtn:hover {
        background: rgba(255, 255, 255, 0.18);
      }
      .xenh-plikes-vbtn:active {
        transform: scale(0.94);
      }
      .xenh-plikes-vbtn:focus-visible {
        box-shadow: 0 0 0 2px rgba(29, 155, 240, 0.9);
      }
      .xenh-plikes-vtime {
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 13px;
        font-weight: 400;
        line-height: 18px;
        color: #ffffff;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.55);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        padding: 0 4px;
        user-select: none;
      }
      /* Official X vertical volume popover centered above mute button */
      .xenh-plikes-vvol {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .xenh-plikes-vvol:hover .xenh-plikes-vmute-btn,
      .xenh-plikes-vvol.is-dragging .xenh-plikes-vmute-btn {
        background: rgba(255, 255, 255, 0.18);
      }
      .xenh-plikes-vvol-pop {
        position: absolute;
        left: 50%;
        bottom: 100%;
        padding-bottom: 4px;
        transform: translateX(-50%) translateY(4px);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        z-index: 8;
        transition: opacity 0.14s ease, transform 0.14s ease, visibility 0.14s;
      }
      .xenh-plikes-vvol:hover .xenh-plikes-vvol-pop,
      .xenh-plikes-vvol:focus-within .xenh-plikes-vvol-pop,
      .xenh-plikes-vvol.is-dragging .xenh-plikes-vvol-pop {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translateX(-50%) translateY(0);
      }
      .xenh-plikes-vvol-pill {
        width: 28px;
        height: 112px;
        padding: 14px 0;
        box-sizing: border-box;
        border-radius: 9999px;
        background: rgba(15, 20, 25, 0.56);
        -webkit-backdrop-filter: blur(4px);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        touch-action: none;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
      }
      .xenh-plikes-vvol-slider {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        outline: none;
      }
      .xenh-plikes-vvol-slider:focus-visible .xenh-plikes-vvol-thumb {
        box-shadow: 0 0 0 3px rgba(29, 155, 240, 0.9);
      }
      .xenh-plikes-vvol-track {
        position: relative;
        width: 4px;
        height: 100%;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.36);
        pointer-events: none;
      }
      .xenh-plikes-vvol-fill {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 0%;
        border-radius: 9999px;
        background: #ffffff;
        opacity: 0;
        pointer-events: none;
      }
      .xenh-plikes-vvol-thumb {
        position: absolute;
        left: 50%;
        bottom: 0%;
        width: 14px;
        height: 14px;
        border-radius: 9999px;
        background: #ffffff;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
        transform: translate(-50%, 50%);
        pointer-events: none;
        transition: transform 0.08s ease;
      }
      .xenh-plikes-vvol.is-dragging .xenh-plikes-vvol-thumb {
        transform: translate(-50%, 50%) scale(1.12);
      }
      /* Official X settings gear + playback speed popover */
      .xenh-plikes-vsettings {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .xenh-plikes-vsettings.is-open .xenh-plikes-vsettings-btn {
        background: rgba(255, 255, 255, 0.18);
      }
      .xenh-plikes-vmenu {
        position: absolute;
        right: 0;
        bottom: calc(100% + 6px);
        min-width: 132px;
        max-height: 196px;
        overflow-y: auto;
        padding: 4px 0;
        border-radius: 12px;
        background: rgba(15, 20, 25, 0.94);
        -webkit-backdrop-filter: blur(8px);
        backdrop-filter: blur(8px);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
        z-index: 9;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transform: translateY(4px);
        transition: opacity 0.14s ease, transform 0.14s ease, visibility 0.14s;
        scrollbar-width: thin;
        scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
      }
      .xenh-plikes-vsettings.is-open .xenh-plikes-vmenu {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translateY(0);
      }
      .xenh-plikes-vmenu-head {
        padding: 5px 12px 4px;
        font-size: 11px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.6);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        margin-bottom: 2px;
        white-space: nowrap;
      }
      .xenh-plikes-vmenu-item {
        appearance: none;
        border: none;
        background: transparent;
        color: #ffffff;
        width: 100%;
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 500;
        line-height: 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        cursor: pointer;
        text-align: left;
        transition: background 0.12s ease;
      }
      .xenh-plikes-vmenu-item:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .xenh-plikes-vmenu-item.is-active {
        font-weight: 700;
      }
      .xenh-plikes-vmenu-check {
        width: 15px;
        height: 15px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: rgb(29, 155, 240);
        opacity: 0;
        flex-shrink: 0;
      }
      .xenh-plikes-vmenu-item.is-active .xenh-plikes-vmenu-check {
        opacity: 1;
      }
      /* Compact portrait / multi-media grid cells */
      .xenh-plikes-vplayer.is-compact .xenh-plikes-vbtn {
        width: 28px;
        height: 28px;
      }
      .xenh-plikes-vplayer.is-compact .xenh-plikes-vtime {
        font-size: 12px;
        padding: 0 2px;
      }
      .xenh-plikes-vplayer.is-compact .xenh-plikes-vpip-btn {
        display: none;
      }
      .xenh-plikes-media-grid.count-2 .xenh-plikes-vplay-badge,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-vplay-badge,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-vplay-badge {
        width: 44px;
        height: 44px;
      }
      .xenh-plikes-media-grid.count-2 .xenh-plikes-vplay-badge svg,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-vplay-badge svg,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-vplay-badge svg {
        width: 24px !important;
        height: 24px !important;
      }
      .xenh-plikes-media-grid.count-2 .xenh-plikes-vsettings,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-vsettings,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-vsettings,
      .xenh-plikes-media-grid.count-2 .xenh-plikes-vpip-btn,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-vpip-btn,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-vpip-btn {
        display: none;
      }
      .xenh-plikes-media-grid.count-2 .xenh-plikes-vvol-pill,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-vvol-pill,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-vvol-pill {
        width: 26px;
        height: 82px;
        padding: 12px 0;
      }
      .xenh-plikes-media-grid.count-2 .xenh-plikes-vbar,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-vbar,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-vbar {
        padding: 16px 6px 5px;
      }
      .xenh-plikes-media-grid.count-2 .xenh-plikes-vbtn,
      .xenh-plikes-media-grid.count-3 .xenh-plikes-vbtn,
      .xenh-plikes-media-grid.count-4 .xenh-plikes-vbtn {
        width: 28px;
        height: 28px;
      }
      /* Fullscreen rules placed LAST (separate from vendor prefixes so Firefox/Zen never drops them) */
      .xenh-plikes-vplayer.is-fullscreen {
        position: fixed !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        max-width: none !important;
        max-height: none !important;
        border-radius: 0 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: #000000 !important;
      }
      .xenh-plikes-vplayer:fullscreen {
        position: fixed !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        max-width: none !important;
        max-height: none !important;
        border-radius: 0 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: #000000 !important;
      }
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-video,
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vposter {
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
        object-fit: contain !important;
      }
      .xenh-plikes-vplayer:fullscreen .xenh-plikes-video,
      .xenh-plikes-vplayer:fullscreen .xenh-plikes-vposter {
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
        object-fit: contain !important;
      }
      .xenh-plikes-vplayer.is-fullscreen.is-playing:not(.is-controls-visible):not(.is-seeking):not(.is-vol-dragging):not(.is-menu-open),
      .xenh-plikes-vplayer.is-fullscreen.is-playing:not(.is-controls-visible):not(.is-seeking):not(.is-vol-dragging):not(.is-menu-open) .xenh-plikes-video {
        cursor: none !important;
      }
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vbar {
        padding: 28px 18px 12px !important;
      }
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vbtn {
        width: 36px !important;
        height: 36px !important;
      }
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vsettings,
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vpip-btn {
        display: inline-flex !important;
      }
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vtime {
        font-size: 14px !important;
        padding: 0 6px !important;
      }
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vvol-pill {
        width: 30px !important;
        height: 122px !important;
        padding: 14px 0 !important;
      }
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vplay-badge {
        width: 68px !important;
        height: 68px !important;
      }
      .xenh-plikes-vplayer.is-fullscreen .xenh-plikes-vplay-badge svg {
        width: 38px !important;
        height: 38px !important;
      }
      .xenh-plikes-media-badge {
        position: absolute;
        left: 10px;
        bottom: 10px;
        z-index: 3;
        padding: 2px 6px;
        border-radius: 4px;
        background: rgba(15, 20, 25, 0.78);
        color: #ffffff;
        font-size: 11px;
        font-weight: 700;
        pointer-events: none;
      }
      .xenh-plikes-quote {
        margin-top: 10px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        border-radius: 16px;
        padding: 10px 12px;
        cursor: pointer;
        transition: background-color 0.15s ease;
      }
      .xenh-plikes-quote:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.05));
      }
      .xenh-plikes-quote-head {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13.5px;
        line-height: 18px;
        flex-wrap: wrap;
      }
      .xenh-plikes-quote-avatar {
        width: 18px;
        height: 18px;
        border-radius: 9999px;
        object-fit: cover;
        flex-shrink: 0;
      }
      .xenh-plikes-quote-text {
        margin-top: 4px;
        font-size: 14px;
        line-height: 19px;
        white-space: pre-wrap;
        word-break: break-word;
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-plikes-quote-thumb {
        margin-top: 8px;
        width: 100%;
        max-height: 240px;
        border-radius: 12px;
        object-fit: cover;
        display: block;
      }
      .xenh-plikes-linkcard {
        display: block;
        margin-top: 10px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        border-radius: 16px;
        overflow: hidden;
        text-decoration: none;
        color: inherit;
        transition: background-color 0.15s ease;
      }
      .xenh-plikes-linkcard:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.05));
      }
      .xenh-plikes-linkcard-img {
        width: 100%;
        max-height: 260px;
        object-fit: cover;
        display: block;
        border-bottom: 1px solid var(--xenh-border, rgb(47, 51, 54));
      }
      .xenh-plikes-linkcard-body {
        padding: 10px 12px;
      }
      .xenh-plikes-linkcard-domain {
        font-size: 12.5px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-plikes-linkcard-title {
        margin-top: 2px;
        font-size: 14.5px;
        font-weight: 600;
        color: var(--xenh-text, rgb(231, 233, 234));
        line-height: 19px;
      }
      .xenh-plikes-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        column-gap: 4px;
        margin-top: 12px;
        min-height: 20px;
        width: 100%;
        max-width: 100%;
      }
      .xenh-plikes-act-slot {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        flex: 1 1 0%;
        min-width: 0;
      }
      .xenh-plikes-act-right {
        display: inline-flex;
        align-items: center;
        gap: 14px;
        flex: 0 0 auto;
        margin-left: auto;
      }
      @media (max-width: 500px) {
        .xenh-plikes-act-right {
          gap: 10px;
        }
      }
      .xenh-plikes-act-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        padding: 0;
        margin: 0;
        border: 0;
        border-radius: 9999px;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        box-sizing: content-box;
        min-width: 0;
        min-height: 0;
        flex-shrink: 0;
        color: var(--xenh-muted, rgb(113, 118, 123));
        font-family: inherit;
        font-size: 13px;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        cursor: pointer;
        outline: none;
        transition: color 0.18s ease, background-color 0.18s ease, opacity 0.18s ease;
      }
      .xenh-plikes-act-btn.is-icon-only {
        justify-content: center;
        padding: 8px;
        margin: -8px;
      }
      .xenh-plikes-act-ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .xenh-plikes-act-btn.has-count .xenh-plikes-act-ico {
        padding: 8px;
        margin: -8px;
        border-radius: 9999px;
        transition: background-color 0.18s ease;
      }
      .xenh-plikes-act-count {
        padding-left: 4px;
        font-size: 13px;
        line-height: 16px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .xenh-plikes-act-count:empty {
        display: none;
      }
      .xenh-plikes-act-btn svg,
      .xenh-plikes-lb-btn svg {
        pointer-events: none;
        flex-shrink: 0;
      }
      .xenh-plikes-act-btn:hover {
        color: rgb(29, 155, 240);
      }
      .xenh-plikes-act-btn.is-icon-only:hover,
      .xenh-plikes-act-btn.has-count:hover .xenh-plikes-act-ico {
        background-color: rgba(29, 155, 240, 0.1);
      }
      .xenh-plikes-act-btn.is-retweet:hover {
        color: rgb(0, 186, 124);
      }
      .xenh-plikes-act-btn.is-retweet.has-count:hover .xenh-plikes-act-ico {
        background-color: rgba(0, 186, 124, 0.1);
      }
      .xenh-plikes-act-btn.is-retweeted {
        color: rgb(0, 186, 124);
      }
      .xenh-plikes-act-btn.is-like:hover {
        color: rgb(249, 24, 128);
      }
      .xenh-plikes-act-btn.is-like.has-count:hover .xenh-plikes-act-ico {
        background-color: rgba(249, 24, 128, 0.1);
      }
      .xenh-plikes-act-btn.is-liked {
        color: rgb(249, 24, 128);
      }
      .xenh-plikes-act-btn.is-bookmarked {
        color: rgb(29, 155, 240);
      }
      .xenh-plikes-act-btn.is-done {
        color: rgb(0, 186, 124) !important;
        background-color: rgba(0, 186, 124, 0.12);
      }
      .xenh-plikes-act-btn:disabled,
      .xenh-plikes-act-btn.xenh-busy {
        opacity: 0.45;
        pointer-events: none;
      }
      #xenh-plikes-share-menu {
        position: fixed;
        z-index: 999960;
        min-width: 196px;
        max-width: 280px;
        border-radius: 12px;
        overflow: hidden;
        background: var(--xenh-menu-bg, #000000);
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        box-shadow: rgba(255, 255, 255, 0.2) 0px 0px 15px, rgba(255, 255, 255, 0.15) 0px 0px 3px 1px;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        padding: 4px 0;
      }
      #xenh-plikes-share-menu.is-light {
        box-shadow: rgba(101, 119, 134, 0.2) 0px 0px 15px, rgba(101, 119, 134, 0.15) 0px 0px 3px 1px;
      }
      .xenh-plikes-share-item {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 12px 16px;
        border: 0;
        background: transparent;
        color: var(--xenh-text, rgb(231, 233, 234));
        font-family: inherit;
        font-size: 15px;
        font-weight: 700;
        line-height: 20px;
        text-align: left;
        cursor: pointer;
        box-sizing: border-box;
        transition: background-color 0.15s ease;
      }
      .xenh-plikes-share-item:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.08));
      }
      .xenh-plikes-share-item svg {
        flex-shrink: 0;
        pointer-events: none;
      }
      .xenh-plikes-footer {
        padding: 24px 16px 40px;
        text-align: center;
        font-size: 13.5px;
        color: var(--xenh-muted, rgb(113, 118, 123));
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .xenh-plikes-spinner {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 3px solid rgba(29, 155, 240, 0.22);
        border-top-color: rgb(29, 155, 240);
        animation: xenh-spin 0.75s linear infinite;
      }
      @keyframes xenh-spin {
        to { transform: rotate(360deg); }
      }
      .xenh-plikes-err-actions {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;
      }
      #xenh-likes-img-lightbox {
        position: fixed;
        inset: 0;
        z-index: 999970;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        box-sizing: border-box;
      }
      .xenh-plikes-lb-img {
        max-width: 92vw;
        max-height: 88vh;
        object-fit: contain;
        border-radius: 8px;
        box-shadow: 0 12px 48px rgba(0, 0, 0, 0.75);
      }
      .xenh-plikes-lb-btn {
        position: fixed;
        width: 40px;
        height: 40px;
        border-radius: 9999px;
        border: 0;
        appearance: none;
        -webkit-appearance: none;
        background: rgba(15, 20, 25, 0.78);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.15s ease;
      }
      .xenh-plikes-lb-btn:hover {
        background: rgba(39, 44, 48, 0.92);
      }
      .xenh-plikes-lb-close {
        top: 16px;
        left: 16px;
      }
      .xenh-plikes-lb-dl {
        top: 16px;
        right: 16px;
      }
      .xenh-plikes-lb-prev {
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
      }
      .xenh-plikes-lb-next {
        right: 16px;
        top: 50%;
        transform: translateY(-50%);
      }

      /* Left Sidebar Control Panel Entry Button (auto-matched to native sibling typography & geometry) */
      #xenh-nav-entry {
        display: flex;
        align-items: center;
        width: 100%;
        margin: 0;
        padding: var(--xenh-nav-row-pad-top, 4px) 0 var(--xenh-nav-row-pad-bottom, 4px) 0;
        border: 0;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        font: inherit;
        text-align: inherit;
        cursor: pointer;
        outline: none;
        box-sizing: border-box;
        overflow: hidden;
      }
      #xenh-nav-entry .xenh-nav-inner {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--xenh-nav-gap, 20px);
        padding: var(--xenh-nav-pad-y, 12px);
        border-radius: 9999px;
        color: var(--xenh-nav-text, rgb(231, 233, 234));
        font-family: var(--xenh-nav-font-family, TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
        font-size: var(--xenh-nav-font-size, 20px);
        font-weight: var(--xenh-nav-font-weight, 400);
        line-height: var(--xenh-nav-line-height, 24px);
        letter-spacing: var(--xenh-nav-letter-spacing, normal);
        word-spacing: var(--xenh-nav-word-spacing, normal);
        font-style: var(--xenh-nav-font-style, normal);
        text-rendering: var(--xenh-nav-text-rendering, auto);
        transition: background-color 0.18s ease;
        max-width: 100%;
        box-sizing: border-box;
      }
      #xenh-nav-entry .xenh-nav-inner svg {
        flex-shrink: 0;
        pointer-events: none;
      }
      #xenh-nav-entry.is-expanded .xenh-nav-inner {
        padding: var(--xenh-nav-pad-y, 12px) var(--xenh-nav-pad-right, 24px) var(--xenh-nav-pad-y, 12px) var(--xenh-nav-pad-left, 12px);
      }
      #xenh-nav-entry:not(.is-expanded) .xenh-nav-inner {
        gap: 0;
        padding: var(--xenh-nav-pad-y, 12px);
      }
      #xenh-nav-entry:hover .xenh-nav-inner {
        background-color: var(--xenh-nav-hover, rgba(231, 233, 234, 0.1));
      }
      #xenh-nav-entry .xenh-nav-label {
        white-space: nowrap;
        font: inherit;
        letter-spacing: inherit;
        word-spacing: inherit;
      }
      #xenh-nav-entry:not(.is-expanded) .xenh-nav-label {
        display: none;
      }
      html.xenh-hide-nav-entry #xenh-nav-entry {
        display: none !important;
      }

      /* Mobile / Tablet Slide-Out Drawer Control Panel Entry */
      #xenh-drawer-entry {
        display: flex;
        align-items: center;
        gap: 24px;
        width: 100%;
        min-height: 48px;
        margin: 0;
        padding: 12px 16px;
        border: 0;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        color: var(--xenh-drawer-text, rgb(231, 233, 234));
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 20px;
        font-weight: 700;
        line-height: 24px;
        text-align: left;
        cursor: pointer;
        outline: none;
        box-sizing: border-box;
        transition: background-color 0.15s ease;
      }
      #xenh-drawer-entry svg {
        flex-shrink: 0;
        pointer-events: none;
      }
      #xenh-drawer-entry:hover,
      #xenh-drawer-entry:active {
        background-color: var(--xenh-drawer-hover, rgba(231, 233, 234, 0.1));
      }

      /* In-page Confirmation Modal (above Control Panel) */
      #xenh-confirm-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.58);
        backdrop-filter: blur(2px);
        z-index: 999980;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
      }
      #xenh-confirm-modal {
        width: min(380px, 92vw);
        background: var(--xenh-bg, #000000);
        color: var(--xenh-text, rgb(231, 233, 234));
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        border-radius: 16px;
        box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6);
        padding: 20px 22px 18px;
        box-sizing: border-box;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      .xenh-confirm-title {
        font-size: 17px;
        font-weight: 700;
        line-height: 1.35;
        margin: 0 0 10px;
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-confirm-body {
        font-size: 13.5px;
        line-height: 1.55;
        color: var(--xenh-muted, rgb(113, 118, 123));
        margin: 0 0 18px;
      }
      .xenh-confirm-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 10px;
      }
      .xenh-confirm-btn {
        border-radius: 9999px;
        padding: 7px 16px;
        appearance: none;
        -webkit-appearance: none;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: transparent;
        color: var(--xenh-text, rgb(231, 233, 234));
        transition: background-color 0.15s ease, opacity 0.15s ease;
      }
      .xenh-confirm-btn:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.1));
      }
      .xenh-confirm-btn.is-primary {
        border-color: rgb(29, 155, 240);
        background: rgb(29, 155, 240);
        color: #ffffff;
      }
      .xenh-confirm-btn.is-primary:hover {
        opacity: 0.9;
        background: rgb(29, 155, 240);
      }

      /* Control Panel Modal (Extensible Two-Column Layout) */
      #xenh-panel-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(91, 112, 131, 0.45);
        backdrop-filter: blur(3px);
        z-index: 999950;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
      }
      #xenh-panel-modal {
        width: min(740px, 96vw);
        height: clamp(500px, 78vh, 760px);
        max-height: calc(100vh - 32px);
        background: var(--xenh-bg, #000000);
        color: var(--xenh-text, rgb(231, 233, 234));
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        border-radius: 16px;
        box-shadow: 0 16px 48px rgba(0, 0, 0, 0.55);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      .xenh-panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        border-bottom: 1px solid var(--xenh-border, rgb(47, 51, 54));
        flex-shrink: 0;
      }
      .xenh-panel-title-group {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .xenh-panel-title {
        font-size: 17px;
        font-weight: 700;
        margin: 0;
      }
      .xenh-panel-ver {
        font-size: 11px;
        font-weight: 600;
        padding: 2px 7px;
        border-radius: 9999px;
        background: rgba(29, 155, 240, 0.14);
        color: rgb(29, 155, 240);
      }
      .xenh-panel-close {
        width: 34px;
        height: 34px;
        border-radius: 9999px;
        border: 0;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        color: var(--xenh-text, rgb(231, 233, 234));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.15s ease;
      }
      .xenh-panel-close svg,
      .xenh-tab-btn svg {
        pointer-events: none;
        flex-shrink: 0;
      }
      .xenh-panel-close:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.1));
      }
      .xenh-panel-body {
        display: flex;
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
      }
      .xenh-panel-sidebar {
        width: 176px;
        flex-shrink: 0;
        min-height: 0;
        border-right: 1px solid var(--xenh-border, rgb(47, 51, 54));
        padding: 10px 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        overflow-y: auto;
        box-sizing: border-box;
      }
      .xenh-tab-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 10px 12px;
        border: 0;
        border-radius: 10px;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        color: var(--xenh-muted, rgb(113, 118, 123));
        font-family: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
        transition: background-color 0.15s ease, color 0.15s ease;
        box-sizing: border-box;
      }
      .xenh-tab-btn:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.09));
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-tab-btn.is-active {
        background: rgba(29, 155, 240, 0.14);
        color: rgb(29, 155, 240);
      }
      .xenh-panel-content {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        padding: 16px 20px;
        overflow-y: auto;
        box-sizing: border-box;
      }
      .xenh-section {
        margin-bottom: 18px;
      }
      .xenh-section:last-child {
        margin-bottom: 0;
      }
      .xenh-section-title {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.03em;
        color: var(--xenh-muted, rgb(113, 118, 123));
        margin: 0 0 8px 2px;
      }
      .xenh-card {
        background: var(--xenh-surface, #16181c);
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        border-radius: 12px;
        overflow: hidden;
      }
      .xenh-setting-row,
      .xenh-naventry-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--xenh-border, rgb(47, 51, 54));
      }
      .xenh-setting-row:last-child,
      .xenh-naventry-row:last-child {
        border-bottom: 0;
      }
      .xenh-setting-info {
        min-width: 0;
        flex: 1;
      }
      .xenh-setting-title-line {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .xenh-setting-title {
        font-size: 14px;
        font-weight: 600;
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-tag-warn {
        font-size: 11px;
        font-weight: 600;
        padding: 1px 6px;
        border-radius: 9999px;
        background: rgba(255, 173, 31, 0.16);
        color: rgb(255, 173, 31);
      }
      .xenh-setting-desc {
        margin-top: 3px;
        font-size: 12px;
        line-height: 1.45;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-switch-btn {
        border: 0;
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        padding: 4px;
        cursor: pointer;
        flex-shrink: 0;
      }
      .xenh-action-btn {
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        color: var(--xenh-text, rgb(231, 233, 234));
        border-radius: 9999px;
        padding: 5px 12px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.15s ease;
        white-space: nowrap;
      }
      .xenh-action-btn:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.1));
      }
      .xenh-action-btn.is-primary {
        border-color: rgb(29, 155, 240);
        color: rgb(29, 155, 240);
      }
      .xenh-action-btn.is-primary:hover {
        background: rgba(29, 155, 240, 0.14);
      }
      .xenh-action-btn.is-danger {
        border-color: rgba(244, 33, 46, 0.5);
        color: rgb(244, 33, 46);
      }
      .xenh-action-btn.is-danger:hover {
        background: rgba(244, 33, 46, 0.12);
      }
      .xenh-lang-select {
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: var(--xenh-bg, rgb(0, 0, 0));
        color: var(--xenh-text, rgb(231, 233, 234));
        border-radius: 9999px;
        padding: 5px 12px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        outline: none;
        max-width: 210px;
      }
      .xenh-lang-select:hover,
      .xenh-lang-select:focus-visible {
        border-color: rgb(29, 155, 240);
      }
      .xenh-lang-select option {
        background: var(--xenh-bg, rgb(0, 0, 0));
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-history-header,
      .xenh-tweetbtn-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 14px;
        border-bottom: 1px solid var(--xenh-border, rgb(47, 51, 54));
        font-size: 12px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-history-list {
        max-height: 210px;
        overflow-y: auto;
      }
      .xenh-history-empty {
        padding: 20px 14px;
        text-align: center;
        font-size: 12px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-history-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 14px;
        border-bottom: 1px solid var(--xenh-border, rgb(47, 51, 54));
        font-size: 13px;
      }
      .xenh-history-item:last-child {
        border-bottom: 0;
      }
      .xenh-history-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex-wrap: wrap;
      }
      .xenh-history-link {
        color: var(--xenh-text, rgb(231, 233, 234));
        font-weight: 600;
        text-decoration: none;
      }
      .xenh-history-link:hover {
        text-decoration: underline;
      }
      .xenh-tag-ad {
        font-size: 11px;
        font-weight: 600;
        padding: 1px 6px;
        border-radius: 9999px;
        background: rgba(244, 33, 46, 0.15);
        color: rgb(244, 33, 46);
      }
      .xenh-tag-sync {
        font-size: 11px;
        font-weight: 600;
        padding: 1px 6px;
        border-radius: 9999px;
        background: rgba(29, 155, 240, 0.15);
        color: rgb(29, 155, 240);
      }
      .xenh-tag-manual {
        font-size: 11px;
        font-weight: 600;
        padding: 1px 6px;
        border-radius: 9999px;
        background: rgba(113, 118, 123, 0.22);
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-sync-summary {
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .xenh-sync-stat-line {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 13px;
      }
      .xenh-sync-status-msg {
        font-size: 12px;
        line-height: 1.45;
        color: rgb(29, 155, 240);
      }
      .xenh-sync-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .xenh-history-time {
        font-size: 11px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-import-box {
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .xenh-import-textarea {
        width: 100%;
        min-height: 76px;
        border-radius: 8px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: var(--xenh-bg, #000000);
        color: var(--xenh-text, rgb(231, 233, 234));
        padding: 8px 10px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 12px;
        resize: vertical;
        box-sizing: border-box;
      }
      .xenh-sidebar-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        padding: 12px;
      }
      .xenh-sidebar-tile,
      .xenh-rsidebar-tile,
      .xenh-tweetbtn-tile {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: transparent;
        cursor: pointer;
        transition: background-color 0.15s ease, border-color 0.15s ease;
        user-select: none;
        min-width: 0;
      }
      .xenh-sidebar-tile:hover,
      .xenh-rsidebar-tile:hover,
      .xenh-tweetbtn-tile:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.08));
      }
      .xenh-sidebar-tile.is-hidden,
      .xenh-rsidebar-tile.is-hidden,
      .xenh-tweetbtn-tile.is-hidden {
        border-color: rgba(29, 155, 240, 0.45);
        background: rgba(29, 155, 240, 0.08);
      }
      .xenh-sidebar-tile-info {
        min-width: 0;
        flex: 1;
      }
      .xenh-sidebar-tile-title {
        font-size: 13px;
        font-weight: 600;
        color: var(--xenh-text, rgb(231, 233, 234));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .xenh-sidebar-tile.is-hidden .xenh-sidebar-tile-title,
      .xenh-rsidebar-tile.is-hidden .xenh-sidebar-tile-title,
      .xenh-tweetbtn-tile.is-hidden .xenh-sidebar-tile-title {
        color: var(--xenh-muted, rgb(113, 118, 123));
        text-decoration: line-through;
      }
      .xenh-sidebar-tile-sub {
        margin-top: 2px;
        font-size: 11px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      @media (max-width: 620px) {
        #xenh-panel-modal {
          height: min(86vh, 680px);
          max-height: calc(100vh - 24px);
        }
        .xenh-sidebar-grid {
          grid-template-columns: 1fr;
        }
        .xenh-panel-body {
          flex-direction: column;
        }
        .xenh-panel-sidebar {
          width: 100%;
          flex-direction: row;
          flex-shrink: 0;
          border-right: 0;
          border-bottom: 1px solid var(--xenh-border, rgb(47, 51, 54));
          overflow-x: auto;
          overflow-y: hidden;
          padding: 8px;
        }
        .xenh-tab-btn {
          width: auto;
          white-space: nowrap;
        }
      }

      /* Subtle Right-Sidebar Footer Notice for Auto-Blocked Ads (Matches X Footer Style) */
      #xenh-sidebar-ad-notice {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        column-gap: 6px;
        row-gap: 2px;
        margin-top: 8px;
        padding: 0 16px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 13px;
        font-weight: 400;
        line-height: 16px;
        color: var(--xenh-footer-color, rgb(113, 118, 123));
        box-sizing: border-box;
      }
      .xenh-footer-sep {
        user-select: none;
        opacity: 0.85;
      }
      .xenh-footer-link,
      .xenh-footer-action {
        color: inherit;
        font: inherit;
        line-height: inherit;
        text-decoration: none;
        background: transparent;
        border: 0;
        padding: 0;
        margin: 0;
        cursor: pointer;
      }
      .xenh-footer-link:hover,
      .xenh-footer-action:hover {
        text-decoration: underline;
      }
      .xenh-footer-action:disabled {
        opacity: 0.5;
        cursor: default;
        text-decoration: none;
      }

      /* Floating Interactive Toast */
      #xenh-toast {
        position: fixed;
        left: 50%;
        bottom: 28px;
        transform: translateX(-50%) translateY(16px);
        background: rgb(29, 155, 240);
        color: #ffffff;
        padding: 9px 16px;
        border-radius: 9999px;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 14px;
        font-weight: 600;
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.4);
        z-index: 999999;
        opacity: 0;
        pointer-events: none;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        transition: opacity 0.18s ease, transform 0.18s ease;
      }
      #xenh-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      #xenh-toast.has-action {
        pointer-events: auto;
      }
      .xenh-toast-action {
        border: 1px solid rgba(255, 255, 255, 0.55);
        appearance: none;
        -webkit-appearance: none;
        background: rgba(255, 255, 255, 0.18);
        color: #ffffff;
        border-radius: 9999px;
        padding: 2px 10px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .xenh-toast-action:hover {
        background: rgba(255, 255, 255, 0.32);
      }

      /* Floating Hover Tooltip (Matches X's native HoverLabel pill) */
      #xenh-tooltip {
        position: fixed;
        top: 0;
        left: 0;
        padding: 4px 8px;
        border-radius: 16px;
        background: rgba(70, 70, 70, 0.9);
        color: #ffffff;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 11px;
        font-weight: 500;
        line-height: 12px;
        white-space: nowrap;
        z-index: 999999;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.12s ease;
      }
      #xenh-tooltip.show {
        opacity: 1;
      }
    `;

    try {
      if (typeof GM_addStyle === 'function') {
        const res = GM_addStyle(css);
        return isElementNode(res) ? res : null;
      }
    } catch (_) {}
    const style = document.createElement('style');
    style.id = 'xenh-styles';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
    return style;
  }

  let sidebarAdNoticeTimer = null;
  let sidebarAdNoticeSeq = 0;

  function findSidebarFooterNav() {
    const sidebar =
      typeof getSidebarColumn === 'function'
        ? getSidebarColumn()
        : document.querySelector('[data-testid="sidebarColumn"]');
    if (!sidebar) return null;
    const navs = sidebar.querySelectorAll('nav');
    for (const nav of navs) {
      if (nav.querySelector('a[href*="/tos"], a[href*="/privacy"], a[href*="legal/privacy"]')) {
        return nav;
      }
    }
    const byAria = sidebar.querySelector(
      'nav[aria-label="页脚"], nav[aria-label="頁尾"], nav[aria-label="Footer" i], nav[aria-label="フッター"], nav[aria-label="바닥글"]'
    );
    if (byAria) return byAria;
    return navs.length > 0 ? navs[navs.length - 1] : null;
  }

  function clearSidebarAdNotice() {
    if (sidebarAdNoticeTimer) {
      clearTimeout(sidebarAdNoticeTimer);
      sidebarAdNoticeTimer = null;
    }
    state.sidebarAdNotice = null;
    const el = document.getElementById('xenh-sidebar-ad-notice');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function showSidebarAdNotice(notice) {
    if (!state.config.showAutoBlockToast) {
      clearSidebarAdNotice();
      return;
    }
    if (sidebarAdNoticeTimer) {
      clearTimeout(sidebarAdNoticeTimer);
      sidebarAdNoticeTimer = null;
    }
    const seq = ++sidebarAdNoticeSeq;
    state.sidebarAdNotice = {
      id: seq,
      prefixText: String(notice.prefixText || ''),
      handleText: String(notice.handleText || ''),
      screenName: String(notice.screenName || ''),
      actionLabel: notice.actionLabel || '',
      onAction: typeof notice.onAction === 'function' ? notice.onAction : null,
    };
    renderSidebarAdNotice();
    if (notice.autoHideMs && notice.autoHideMs > 0) {
      sidebarAdNoticeTimer = setTimeout(() => {
        if (state.sidebarAdNotice && state.sidebarAdNotice.id === seq) {
          clearSidebarAdNotice();
        }
      }, notice.autoHideMs);
    }
  }

  function renderSidebarAdNotice() {
    const notice = state.sidebarAdNotice;
    if (!state.config.showAutoBlockToast || !notice) {
      const old = document.getElementById('xenh-sidebar-ad-notice');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      return;
    }

    const footerNav = findSidebarFooterNav();
    if (!footerNav || !footerNav.parentElement) {
      // Narrow viewports / routes without a right sidebar: stay silent instead of popping a floating blue toast
      return;
    }

    const parent = footerNav.parentElement;
    const theme = getThemePalette();
    const renderKey = `${notice.id}|${theme.mode}`;
    let host = document.getElementById('xenh-sidebar-ad-notice');

    if (
      host &&
      host.parentElement === parent &&
      footerNav.nextElementSibling === host &&
      host.getAttribute('data-xenh-render-key') === renderKey
    ) {
      return;
    }

    if (!host) {
      host = document.createElement('div');
      host.id = 'xenh-sidebar-ad-notice';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
    }

    // Match X's native footer typography, color and horizontal alignment
    try {
      const navCs = getComputedStyle(footerNav);
      if (navCs) {
        if (navCs.paddingLeft) host.style.paddingLeft = navCs.paddingLeft;
        if (navCs.paddingRight) host.style.paddingRight = navCs.paddingRight;
      }
      const refNode = footerNav.querySelector('a span, span, a');
      const refCs = refNode ? getComputedStyle(refNode) : null;
      host.style.fontFamily =
        (refCs && refCs.fontFamily) ||
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      host.style.fontSize = (refCs && refCs.fontSize) || '13px';
      host.style.lineHeight = (refCs && refCs.lineHeight) || '16px';
      host.style.setProperty('--xenh-footer-color', (refCs && refCs.color) || theme.muted);
    } catch (_) {
      host.style.setProperty('--xenh-footer-color', theme.muted);
    }

    host.replaceChildren();

    const mainSpan = document.createElement('span');
    if (notice.prefixText) {
      mainSpan.appendChild(document.createTextNode(notice.handleText ? `${notice.prefixText} ` : notice.prefixText));
    }
    if (notice.handleText) {
      const cleanSn = sanitizeScreenName(notice.screenName);
      if (cleanSn) {
        const a = document.createElement('a');
        a.className = 'xenh-footer-link';
        a.href = `/${cleanSn}`;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = notice.handleText;
        mainSpan.appendChild(a);
      } else {
        mainSpan.appendChild(document.createTextNode(notice.handleText));
      }
    }
    host.appendChild(mainSpan);

    if (notice.actionLabel && notice.onAction) {
      const sep = document.createElement('span');
      sep.className = 'xenh-footer-sep';
      sep.setAttribute('aria-hidden', 'true');
      sep.textContent = '·';
      host.appendChild(sep);

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'xenh-footer-action';
      actionBtn.textContent = notice.actionLabel;
      actionBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        actionBtn.disabled = true;
        try {
          await notice.onAction();
        } finally {
          actionBtn.disabled = false;
        }
      });
      host.appendChild(actionBtn);
    }

    host.setAttribute('data-xenh-render-key', renderKey);

    if (host.parentElement !== parent || footerNav.nextElementSibling !== host) {
      parent.insertBefore(host, footerNav.nextSibling);
    }
  }

  let toastTimer = null;
  let toastCleanupTimer = null;
  function showToast(msg, actionLabel, onAction) {
    if (!document.body) return;
    let el = document.getElementById('xenh-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'xenh-toast';
      document.body.appendChild(el);
    }
    if (toastCleanupTimer) {
      clearTimeout(toastCleanupTimer);
      toastCleanupTimer = null;
    }
    el.replaceChildren();
    const textSpan = document.createElement('span');
    textSpan.textContent = msg;
    el.appendChild(textSpan);

    const dismissToast = () => {
      el.classList.remove('show');
      el.classList.remove('has-action');
      if (toastCleanupTimer) clearTimeout(toastCleanupTimer);
      toastCleanupTimer = setTimeout(() => {
        toastCleanupTimer = null;
        if (!el.classList.contains('show')) {
          el.replaceChildren();
        }
      }, 220);
    };

    if (actionLabel && typeof onAction === 'function') {
      el.classList.add('has-action');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'xenh-toast-action';
      btn.textContent = actionLabel;
      btn.addEventListener(
        'click',
        async (e) => {
          e.preventDefault();
          e.stopPropagation();
          btn.disabled = true;
          btn.blur();
          if (toastTimer) {
            clearTimeout(toastTimer);
            toastTimer = null;
          }
          dismissToast();
          try {
            await onAction();
          } catch (err) {
            try {
              console.warn('[X-Enhancer] toast action error:', err);
            } catch (_) {}
          }
        },
        { once: true }
      );
      el.appendChild(btn);
    } else {
      el.classList.remove('has-action');
    }

    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastTimer = null;
      dismissToast();
    }, actionLabel ? 4500 : 1800);
  }

  let tooltipTimer = null;
  let tooltipAnchor = null;
  let tooltipVisible = false;

  function positionHoverTooltip(anchorEl, text) {
    if (!anchorEl || !anchorEl.isConnected) return;
    let tip = document.getElementById('xenh-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'xenh-tooltip';
      tip.setAttribute('role', 'tooltip');
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    const rect = anchorEl.getBoundingClientRect();
    const tipWidth = tip.offsetWidth || 56;
    const tipHeight = tip.offsetHeight || 20;
    const left = Math.max(
      8,
      Math.min(rect.left + rect.width / 2 - tipWidth / 2, window.innerWidth - tipWidth - 8)
    );
    let top = rect.bottom + 4;
    if (top + tipHeight > window.innerHeight - 8) {
      top = Math.max(8, rect.top - tipHeight - 4);
    }
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
    tip.classList.add('show');
    tooltipVisible = true;
  }

  function showHoverTooltip(anchorEl, text, immediate = false) {
    if (!anchorEl || !anchorEl.isConnected || !text) return;
    tooltipAnchor = anchorEl;
    if (tooltipTimer) {
      clearTimeout(tooltipTimer);
      tooltipTimer = null;
    }
    if (immediate) {
      positionHoverTooltip(anchorEl, text);
    } else {
      tooltipTimer = setTimeout(() => {
        tooltipTimer = null;
        if (tooltipAnchor === anchorEl && anchorEl.isConnected) {
          positionHoverTooltip(anchorEl, text);
        } else if (tooltipAnchor === anchorEl) {
          hideHoverTooltip();
        }
      }, 120);
    }
  }

  function hideHoverTooltip() {
    if (!tooltipAnchor && !tooltipTimer && !tooltipVisible) return;
    tooltipAnchor = null;
    if (tooltipTimer) {
      clearTimeout(tooltipTimer);
      tooltipTimer = null;
    }
    tooltipVisible = false;
    const tip = document.getElementById('xenh-tooltip');
    if (tip) tip.classList.remove('show');
  }

  let tooltipDelegationInstalled = false;

  function installTooltipDelegation() {
    if (tooltipDelegationInstalled) return;
    tooltipDelegationInstalled = true;
    document.addEventListener(
      'pointerover',
      (e) => {
        if (tooltipAnchor && !tooltipAnchor.isConnected) hideHoverTooltip();
        const target = e.target;
        if (!isElementNode(target)) return;
        const host = target.closest('[data-xenh-tip]');
        if (!host) {
          if (tooltipAnchor) hideHoverTooltip();
          return;
        }
        if (host === tooltipAnchor) return;
        const text = host.getAttribute('data-xenh-tip');
        if (text) showHoverTooltip(host, text);
        else hideHoverTooltip();
      },
      true
    );
    document.addEventListener(
      'pointerout',
      (e) => {
        if (!tooltipAnchor) return;
        if (!tooltipAnchor.isConnected) {
          hideHoverTooltip();
          return;
        }
        const target = e.target;
        if (!isElementNode(target) || !tooltipAnchor.contains(target)) return;
        const related = e.relatedTarget;
        if (isElementNode(related) && tooltipAnchor.contains(related)) return;
        hideHoverTooltip();
      },
      true
    );
    document.addEventListener(
      'focusin',
      (e) => {
        if (tooltipAnchor && !tooltipAnchor.isConnected) hideHoverTooltip();
        const target = e.target;
        if (!isElementNode(target)) return;
        const host = target.closest('[data-xenh-tip]');
        const text = host ? host.getAttribute('data-xenh-tip') : '';
        if (host && text) showHoverTooltip(host, text, true);
      },
      true
    );
    document.addEventListener('focusout', hideHoverTooltip, true);
    document.addEventListener('scroll', hideHoverTooltip, { capture: true, passive: true });
  }

  function isSafeHttpUrl(url) {
    if (!url || typeof url !== 'string') return false;
    try {
      const u = new URL(url.trim(), location.origin);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      if (typeof GM_setClipboard === 'function') {
        // Use standard MIME 'text/plain' so both Tampermonkey and Violentmonkey (Firefox) work
        GM_setClipboard(text, 'text/plain');
        return true;
      }
      if (typeof GM !== 'undefined' && GM && typeof GM.setClipboard === 'function') {
        await GM.setClipboard(text, 'text/plain');
        return true;
      }
    } catch (_) {}
    let ta = null;
    try {
      if (!document.body) return false;
      ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      return document.execCommand('copy');
    } catch (_) {
      return false;
    } finally {
      if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
    }
  }

  // =========================================================================
  // 5. Tweet Fiber Metadata Extraction + Copy Link + Media Download + Quick Block + Ad Check
  // =========================================================================
  const STATUS_PATH_RE = /^\/(i\/web|[^/]+)\/status\/(\d+)/;

  function parseResolutionAreaFromUrl(url) {
    const m = String(url || '').match(/\/(\d{2,5})x(\d{2,5})\//);
    return m ? Number(m[1]) * Number(m[2]) : 0;
  }

  function pickBestMp4Variant(variants) {
    if (!Array.isArray(variants)) return null;
    const mp4s = [];
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      if (!v || typeof v.url !== 'string' || !v.url) continue;
      const ct = String(v.content_type || '');
      if (/mp4/i.test(ct) || /\.mp4(?:\?|$)/i.test(v.url)) {
        mp4s.push({
          url: String(v.url),
          bitrate: Number(v.bitrate) || 0,
          area: parseResolutionAreaFromUrl(v.url),
        });
      }
    }
    if (mp4s.length === 0) return null;
    mp4s.sort((a, b) => b.bitrate - a.bitrate || b.area - a.area);
    return mp4s[0].url;
  }

  const ALLOWED_IMG_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif']);

  function buildOrigPhotoRecord(rawUrl, mediaId) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const origUrl = upgradeTwitterImageUrl(rawUrl, 'orig') || rawUrl;
    let ext = 'jpg';
    const fmtM = origUrl.match(/[?&]format=([a-z0-9]+)/i);
    const extM = origUrl.match(/\/[^/?#]+\.([a-z0-9]+)(?::[a-z0-9_]+)?(?:\?|$)/i);
    if (fmtM && ALLOWED_IMG_EXTS.has(fmtM[1].toLowerCase())) {
      ext = fmtM[1].toLowerCase();
    } else if (extM && ALLOWED_IMG_EXTS.has(extM[1].toLowerCase())) {
      ext = extM[1].toLowerCase();
    }
    if (ext === 'jpeg') ext = 'jpg';
    return { kind: 'photo', url: origUrl, ext, mediaId: String(mediaId || '') };
  }

  function collectMediaEntriesFromArray(arr, out, seen, sourceMeta) {
    if (!Array.isArray(arr)) return;
    const srcTweetId = (sourceMeta && sourceMeta.tweetId) || '';
    const srcScreenName = (sourceMeta && sourceMeta.screenName) || '';
    for (let idx = 0; idx < arr.length; idx++) {
      const m = arr[idx];
      if (!m || typeof m !== 'object') continue;
      const slotIndex = idx + 1;
      const mediaId = String(m.id_str || m.media_key || '');
      const type = String(m.type || '').toLowerCase();
      if (type === 'video' || type === 'animated_gif' || (m.video_info && m.video_info.variants)) {
        const bestUrl = pickBestMp4Variant(m.video_info && m.video_info.variants);
        if (bestUrl && !seen.has(bestUrl)) {
          seen.add(bestUrl);
          out.push({
            kind: type === 'animated_gif' ? 'gif' : 'video',
            url: bestUrl,
            ext: 'mp4',
            mediaId,
            slotIndex,
            sourceTweetId: srcTweetId,
            sourceScreenName: srcScreenName,
          });
        }
      } else {
        const rawUrl = m.media_url_https || m.media_url || '';
        const rec = buildOrigPhotoRecord(rawUrl, mediaId);
        if (rec && !seen.has(rec.url)) {
          seen.add(rec.url);
          rec.slotIndex = slotIndex;
          rec.sourceTweetId = srcTweetId;
          rec.sourceScreenName = srcScreenName;
          out.push(rec);
        }
      }
    }
  }

  function extractTweetSourceMeta(t) {
    if (!t || typeof t !== 'object') return { tweetId: '', screenName: '' };
    const legacy = t.legacy && typeof t.legacy === 'object' ? t.legacy : {};
    const uRes = t.core && t.core.user_results && t.core.user_results.result;
    const screenName =
      (t.user && t.user.screen_name) ||
      (uRes && uRes.core && uRes.core.screen_name) ||
      (uRes && uRes.legacy && uRes.legacy.screen_name) ||
      '';
    return {
      tweetId: String(t.rest_id || t.id_str || legacy.id_str || ''),
      screenName: String(screenName || ''),
    };
  }

  function extractMediaFromTweetObj(tweet, allowQuoted = true) {
    const out = [];
    const seen = new Set();
    if (!tweet || typeof tweet !== 'object') return out;

    const extractOne = (t) => {
      if (!t || typeof t !== 'object') return;
      const srcMeta = extractTweetSourceMeta(t);
      const legacy = t.legacy && typeof t.legacy === 'object' ? t.legacy : {};
      collectMediaEntriesFromArray(t.extended_entities && t.extended_entities.media, out, seen, srcMeta);
      collectMediaEntriesFromArray(
        legacy.extended_entities && legacy.extended_entities.media,
        out,
        seen,
        srcMeta
      );
      if (out.length === 0) {
        collectMediaEntriesFromArray(t.entities && t.entities.media, out, seen, srcMeta);
        collectMediaEntriesFromArray(legacy.entities && legacy.entities.media, out, seen, srcMeta);
      }
      // Check unified_card media_entities if still empty
      if (out.length === 0) {
        try {
          const card = t.card || legacy.card;
          const bv =
            (card && card.legacy && card.legacy.binding_values) ||
            (card && card.binding_values) ||
            null;
          let unifiedRaw = '';
          if (Array.isArray(bv)) {
            // Indexed loop avoids passing a sandbox callback to a page-realm Array.prototype.find in Firefox
            for (let bi = 0; bi < bv.length; bi++) {
              const x = bv[bi];
              if (x && x.key === 'unified_card') {
                unifiedRaw = x.value && x.value.string_value;
                break;
              }
            }
          } else if (bv && bv.unified_card && bv.unified_card.string_value) {
            unifiedRaw = bv.unified_card.string_value;
          }
          if (unifiedRaw) {
            const parsedCard = JSON.parse(unifiedRaw);
            if (parsedCard && parsedCard.media_entities && typeof parsedCard.media_entities === 'object') {
              collectMediaEntriesFromArray(Object.values(parsedCard.media_entities), out, seen, srcMeta);
            }
          }
        } catch (_) {}
      }
    };

    extractOne(tweet);
    if (out.length === 0) {
      const legacy = tweet.legacy && typeof tweet.legacy === 'object' ? tweet.legacy : {};
      const rtRaw =
        tweet.retweeted_status ||
        (tweet.retweeted_status_result && tweet.retweeted_status_result.result) ||
        (legacy.retweeted_status_result && legacy.retweeted_status_result.result) ||
        null;
      const rt = rtRaw && (rtRaw.tweet || rtRaw);
      if (rt) extractOne(rt);
    }
    if (out.length === 0 && allowQuoted) {
      const quoted =
        tweet.quoted_status ||
        (tweet.quoted_status_result &&
          tweet.quoted_status_result.result &&
          (tweet.quoted_status_result.result.tweet || tweet.quoted_status_result.result));
      if (quoted) extractOne(quoted);
    }
    return out;
  }

  // ---- React fiber helpers -------------------------------------------------------------------
  // The `__reactFiber$<random>` expando key is fixed for the lifetime of the React root, so find it
  // once instead of running Object.keys(el).find(...) for every element on every scan.
  let reactFiberKey = '';

  function getReactFiber(el) {
    if (!el) return null;
    try {
      // Unwrap Firefox/Zen Xray wrapper so React's page-realm __reactFiber$ expando is visible
      const raw = el.wrappedJSObject ? el.wrappedJSObject : el;
      if (reactFiberKey) {
        const hit = raw[reactFiberKey];
        if (hit) return hit;
      }
      let keys = null;
      try {
        keys = Object.keys(raw);
      } catch (_) {}
      if ((!keys || keys.length === 0) && rawWin && rawWin.Object && typeof rawWin.Object.keys === 'function') {
        try {
          keys = rawWin.Object.keys(raw);
        } catch (_) {}
      }
      if (keys && typeof keys.length === 'number') {
        for (let i = 0; i < keys.length; i++) {
          const key = keys[i];
          if (
            typeof key === 'string' &&
            (key.startsWith('__reactFiber') || key.startsWith('__reactInternalInstance'))
          ) {
            reactFiberKey = key;
            return raw[key] || null;
          }
        }
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  // Walk up the fiber `.return` chain; the first non-undefined visitor result is returned.
  function walkFiber(el, maxDepth, visitor) {
    let cur = getReactFiber(el);
    try {
      for (let i = 0; i < maxDepth && cur; i++) {
        const r = visitor(cur, i);
        if (r !== undefined) return r;
        cur = cur.return;
      }
    } catch (_) {}
    return undefined;
  }

  function extractVideoFromPlayerFiber(article) {
    const out = [];
    const seen = new Set();
    try {
      const players = article.querySelectorAll(
        '[data-testid="videoPlayer"], [data-testid="videoComponent"], video'
      );
      for (const el of players) {
        walkFiber(el, 20, (cur) => {
          const p = cur.memoizedProps;
          if (p) {
            const variants =
              (p.source && p.source.variants) ||
              (p.video_info && p.video_info.variants) ||
              (p.media && p.media.video_info && p.media.video_info.variants) ||
              p.variants;
            const best = pickBestMp4Variant(variants);
            if (best && !seen.has(best)) {
              seen.add(best);
              out.push({ kind: 'video', url: best, ext: 'mp4', mediaId: '' });
            }
            if (p.tweet) {
              for (const item of getMediaForTweetObject(p.tweet)) {
                if (!seen.has(item.url)) {
                  seen.add(item.url);
                  out.push(item);
                }
              }
            }
          }
          return undefined;
        });
      }
    } catch (_) {}
    return out;
  }

  // Media extraction (incl. unified_card JSON.parse) is the expensive part of reading a tweet;
  // memoise it per tweet object so each tweet is parsed once, not once per scan.
  const tweetMediaCache = new WeakMap();

  function getMediaForTweetObject(tweet) {
    if (!tweet || typeof tweet !== 'object') return [];
    try {
      const hit = tweetMediaCache.get(tweet);
      if (hit) return hit;
    } catch (_) {}
    const media = extractMediaFromTweetObj(tweet, true);
    try {
      tweetMediaCache.set(tweet, media);
    } catch (_) {}
    return media;
  }

  /**
   * Cheap tweet metadata from the article's React fiber (id / author / relationship / promoted).
   * `media` is a lazy getter, so callers that only need the author never pay for media parsing.
   */
  function getTweetMeta(article) {
    const p = walkFiber(article, 45, (cur) => {
      const props = cur.memoizedProps;
      return props && props.tweet && props.tweet.user ? props : undefined;
    });
    if (!p) return null;
    try {
      const tweet = p.tweet;
      const u = tweet.user;
      return {
        tweetId: tweet.id_str ? String(tweet.id_str) : '',
        userId: u.id_str ? String(u.id_str) : '',
        screenName: u.screen_name ? String(u.screen_name) : '',
        name: u.name ? String(u.name) : '',
        following: typeof u.following === 'boolean' ? u.following : undefined,
        blocking: typeof u.blocking === 'boolean' ? u.blocking : undefined,
        isPromoted: Boolean(p.promotedContent),
        get media() {
          return getMediaForTweetObject(tweet);
        },
      };
    } catch (_) {
      return null;
    }
  }

  function getFocalTweetIdFromRoute() {
    const m = location.pathname.match(STATUS_PATH_RE);
    return m ? m[2] : '';
  }

  // The focal (main) tweet of a status page. NOT simply "the first article": when the focal tweet
  // is a reply, its ancestor tweets are rendered above it.
  function isFocalTweetArticle(article, meta) {
    const focalId = getFocalTweetIdFromRoute();
    if (!focalId || !article) return false;
    const md = meta || getTweetMeta(article);
    if (md && md.tweetId) return md.tweetId === focalId;
    // Fallback: only the focal tweet renders the quotes / likes / reposts count links.
    return Boolean(
      article.querySelector('a[href$="/quotes"], a[href$="/likes"], a[href$="/retweets"]')
    );
  }

  function extractTweetMediaItems(article, fiberInfo) {
    const out = [];
    const seen = new Set();

    const pushUnique = (item) => {
      if (!item || !item.url || seen.has(item.url)) return;
      seen.add(item.url);
      out.push(item);
    };

    if (fiberInfo && Array.isArray(fiberInfo.media)) {
      for (const m of fiberInfo.media) pushUnique(m);
    }
    if (out.length === 0) {
      const fromPlayer = extractVideoFromPlayerFiber(article);
      for (const m of fromPlayer) pushUnique(m);
    }

    // DOM fallback (photos, background-image photos & direct video sources)
    if (out.length === 0) {
      const photoImgs = article.querySelectorAll(
        '[data-testid="tweetPhoto"] img[src*="pbs.twimg.com/media/"], img[src*="pbs.twimg.com/media/"]'
      );
      for (const img of photoImgs) {
        if (img.closest && img.closest('[data-testid="Tweet-User-Avatar"]')) continue;
        const src = img.getAttribute('src') || '';
        if (!src || src.includes('/emoji/') || src.includes('profile_images')) continue;
        pushUnique(buildOrigPhotoRecord(src, ''));
      }
      const bgDivs = article.querySelectorAll('div[style*="pbs.twimg.com/media/"]');
      for (const div of bgDivs) {
        if (div.closest && div.closest('[data-testid="Tweet-User-Avatar"]')) continue;
        const bg = (div.style && div.style.backgroundImage) || div.getAttribute('style') || '';
        const m = bg.match(/url\((['"]?)(https?:\/\/pbs\.twimg\.com\/media\/[^'")]+)\1\)/i);
        if (m && m[2]) {
          pushUnique(buildOrigPhotoRecord(m[2], ''));
        }
      }
      const videos = article.querySelectorAll('video[src*="video.twimg.com"], video source[src*="video.twimg.com"]');
      for (const v of videos) {
        const src = v.getAttribute('src') || '';
        if (src && !src.startsWith('blob:')) {
          pushUnique({ kind: 'video', url: src, ext: 'mp4', mediaId: '' });
        }
      }
    }
    return out;
  }

  function hasTweetMediaInDom(article) {
    return Boolean(
      article.querySelector(
        '[data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="playButton"], video, img[src*="pbs.twimg.com/media/"], img[src*="pbs.twimg.com/ext_tw_video_thumb/"], img[src*="pbs.twimg.com/amplify_video_thumb/"], img[src*="pbs.twimg.com/tweet_video_thumb/"], div[style*="pbs.twimg.com/media/"]'
      )
    );
  }

  function gmFetchRaw(url, responseType, timeoutMs = 60_000) {
    return new Promise((resolve, reject) => {
      const gmXhr =
        typeof GM_xmlhttpRequest === 'function'
          ? GM_xmlhttpRequest
          : typeof GM !== 'undefined' && GM && typeof GM.xmlHttpRequest === 'function'
            ? GM.xmlHttpRequest
            : null;
      if (!gmXhr) {
        reject(new Error('GM_xmlhttpRequest unavailable'));
        return;
      }
      let settled = false;
      let handle = null;
      const done = (fn, arg) => {
        if (settled) return;
        settled = true;
        if (guard) clearTimeout(guard);
        fn(arg);
      };
      const guard = setTimeout(() => {
        if (handle && typeof handle.abort === 'function') {
          try {
            handle.abort();
          } catch (_) {}
        }
        done(reject, new Error('Timeout'));
      }, timeoutMs + 2000);
      try {
        handle = gmXhr({
          method: 'GET',
          url,
          responseType,
          // Without an explicit timeout `ontimeout` never fires and a stalled request would leave
          // the download button stuck in its busy state forever.
          timeout: timeoutMs,
          onload: (res) => {
            if (res.status >= 200 && res.status < 300 && res.response) {
              done(resolve, { response: res.response, headers: res.responseHeaders || '' });
            } else {
              done(reject, new Error(`HTTP ${res.status}`));
            }
          },
          onerror: () => done(reject, new Error('Network error')),
          ontimeout: () => done(reject, new Error('Timeout')),
          onabort: () => done(reject, new Error('Aborted')),
        });
      } catch (err) {
        done(reject, err);
      }
    });
  }

  async function gmFetchBlob(url, timeoutMs = 60_000) {
    try {
      const { response } = await gmFetchRaw(url, 'blob', timeoutMs);
      if (response) return response;
    } catch (err) {
      // Only fall back to arraybuffer on Firefox/Xray blob issues, never re-fetch on HTTP 4xx/5xx or timeout
      const msg = String((err && err.message) || err || '');
      if (!IS_FIREFOX || /^HTTP\s+\d+|Timeout|Aborted/i.test(msg)) {
        throw err;
      }
    }
    // Firefox fallback: arraybuffer -> local-realm Blob (avoids cross-compartment Blob issues)
    const { response, headers } = await gmFetchRaw(url, 'arraybuffer', timeoutMs);
    const ctM = String(headers || '').match(/^content-type:\s*([^;\r\n]+)/im);
    const mime = ctM ? ctM[1].trim() : 'application/octet-stream';
    const localBlob = new Blob([response], { type: mime });
    localBlob._xenhLocalRealm = true;
    return localBlob;
  }

  function gmDownloadDirect(url, filename, timeoutMs) {
    return new Promise((resolve, reject) => {
      if (typeof GM_download !== 'function') {
        reject(new Error('GM_download unavailable'));
        return;
      }
      let settled = false;
      let dlHandle = null;
      let startedTransfer = false;
      let guard = 0;
      const finish = (fn, arg) => {
        if (settled) return;
        settled = true;
        if (guard) clearTimeout(guard);
        fn(arg);
      };
      const armGuard = (ms) => {
        if (guard) clearTimeout(guard);
        guard = setTimeout(() => {
          if (dlHandle && typeof dlHandle.abort === 'function') {
            try {
              dlHandle.abort();
            } catch (_) {}
          }
          const err = new Error('Timeout');
          err.startedTransfer = startedTransfer;
          finish(reject, err);
        }, ms);
      };
      // Start with a shorter initial handshake guard (especially on Firefox, where non-Browser-API
      // GM_download may stall silently without calling onload/onerror), then extend once bytes flow.
      armGuard(Math.min(timeoutMs, IS_FIREFOX ? 12_000 : 30_000));
      try {
        dlHandle = GM_download({
          url,
          name: filename,
          saveAs: false,
          onprogress: (ev) => {
            if (ev && Number(ev.loaded) > 0) {
              startedTransfer = true;
              armGuard(Math.min(timeoutMs, 120_000));
            }
          },
          onload: () => finish(resolve),
          onerror: (err) => {
            const errObj =
              err && typeof err === 'object' ? err : new Error(String(err || 'GM_download error'));
            const reasonStr = String(
              (errObj && (errObj.error || errObj.details || errObj.message)) || ''
            );
            const isCanceled = /cancel|abort/i.test(reasonStr);
            const wrapped = new Error(reasonStr || 'GM_download error');
            wrapped.startedTransfer = startedTransfer;
            wrapped.userCanceled = isCanceled;
            finish(reject, wrapped);
          },
          ontimeout: () => {
            if (dlHandle && typeof dlHandle.abort === 'function') {
              try {
                dlHandle.abort();
              } catch (_) {}
            }
            const err = new Error('Timeout');
            err.startedTransfer = startedTransfer;
            finish(reject, err);
          },
        });
      } catch (err) {
        finish(reject, err);
      }
    });
  }

  async function triggerBlobDownload(blob, filename) {
    let targetBlob = blob;
    // On Firefox, rebuild cross-compartment Blobs from GM_xmlhttpRequest into the local realm
    // first so URL.createObjectURL always produces a valid content-accessible blob: URL.
    if (
      IS_FIREFOX &&
      targetBlob &&
      !targetBlob._xenhLocalRealm &&
      typeof targetBlob.arrayBuffer === 'function'
    ) {
      try {
        const buf = await targetBlob.arrayBuffer();
        targetBlob = new Blob([buf], { type: targetBlob.type || 'application/octet-stream' });
      } catch (_) {}
    }
    let objUrl = '';
    try {
      objUrl = URL.createObjectURL(targetBlob);
    } catch (_) {
      if (targetBlob && typeof targetBlob.arrayBuffer === 'function') {
        const buf = await targetBlob.arrayBuffer();
        const localBlob = new Blob([buf], { type: targetBlob.type || 'application/octet-stream' });
        objUrl = URL.createObjectURL(localBlob);
      } else {
        throw new Error('Unsupported blob object');
      }
    }
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
      try {
        URL.revokeObjectURL(objUrl);
      } catch (_) {}
    }, 60_000);
  }

  /**
   * Download one media file at its ORIGINAL quality (callers always pass the orig photo URL / the
   * highest-bitrate MP4). Returns { ok, usedGmDownload } (truthy via `.ok`).
   */
  async function downloadMediaFile(url, filename, kind, options) {
    const isVideo = kind === 'video' || kind === 'gif' || /\.mp4(?:\?|$)/i.test(url);
    const preferGm = isVideo || Boolean(options && options.preferGmDownload);
    let gmTried = false;
    // 1. Videos & multi-file batches: GM_download streams straight to disk and avoids Chromium's
    //    multi-file <a download> user-gesture block on items 2..N.
    if (preferGm && typeof GM_download === 'function') {
      gmTried = true;
      try {
        await gmDownloadDirect(url, filename, isVideo ? 10 * 60_000 : 2 * 60_000);
        return { ok: true, usedGmDownload: true };
      } catch (err) {
        // Respect user cancellation and do not start a second blob download of a huge video
        // if GM_download already began streaming.
        if (err && err.userCanceled) {
          return { ok: false, usedGmDownload: true, canceled: true };
        }
        if (isVideo && err && err.startedTransfer) {
          return { ok: false, usedGmDownload: true };
        }
      }
    }
    // 2. GM_xmlhttpRequest blob -> native <a download> (CORS-free on Chrome/Edge/Firefox/Zen)
    if (
      typeof GM_xmlhttpRequest === 'function' ||
      (typeof GM !== 'undefined' && GM && typeof GM.xmlHttpRequest === 'function')
    ) {
      try {
        const blob = await gmFetchBlob(url, isVideo ? 5 * 60_000 : 60_000);
        await triggerBlobDownload(blob, filename);
        return { ok: true, usedGmDownload: false };
      } catch (_) {}
    }
    // 3. Sandbox fetch blob (works for CORS-enabled pbs.twimg.com)
    if (typeof fetch === 'function') {
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), isVideo ? 5 * 60_000 : 60_000) : 0;
      try {
        const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
        if (res.ok) {
          const blob = await res.blob();
          blob._xenhLocalRealm = true;
          await triggerBlobDownload(blob, filename);
          return { ok: true, usedGmDownload: false };
        }
      } catch (_) {
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
    // 4. GM_download fallback if it was not tried yet
    if (!gmTried && typeof GM_download === 'function') {
      try {
        await gmDownloadDirect(url, filename, 2 * 60_000);
        return { ok: true, usedGmDownload: true };
      } catch (_) {}
    }
    return { ok: false, usedGmDownload: false };
  }

  function getDownloadBundleTweetId(bundle) {
    if (!bundle) return '';
    const items = Array.isArray(bundle.items) ? bundle.items : [];
    if (items.length > 0 && items[0] && items[0].sourceTweetId) {
      return String(items[0].sourceTweetId);
    }
    if (bundle.info && bundle.info.tweetId) return String(bundle.info.tweetId);
    const m = String(bundle.tweetUrl || '').match(/\/status\/(\d+)/i);
    return m ? m[1] : '';
  }

  function getDownloadMediaItemKey(item, tweetId, idx) {
    if (!item || !item.url) return '';
    const url = String(item.url);
    const imgKey = getTwitterMediaKey(url);
    if (imgKey) return `img:${imgKey}`;
    const vidM = url.match(/video\.twimg\.com\/[^?#]*\/([A-Za-z0-9_-]+)\.(?:mp4|m3u8)/i);
    if (vidM && vidM[1]) {
      return tweetId ? `vid:${tweetId}:${vidM[1]}` : `vid:${vidM[1]}`;
    }
    if (tweetId) return `twm:${tweetId}:${item.kind || 'm'}:${idx}`;
    return `url:${url.split('?')[0].slice(-64)}`;
  }

  function recordDownloadedBundle(bundle, succeededItems, allSucceeded) {
    const set = state.downloadedMediaSet;
    if (!set) return;
    const tweetId = getDownloadBundleTweetId(bundle);
    const keys = [];
    if (Array.isArray(succeededItems)) {
      for (const entry of succeededItems) {
        const k = getDownloadMediaItemKey(entry.item, tweetId, entry.index);
        if (k) keys.push(k);
      }
    }
    const isWholeTweet = !bundle.currentIndex || bundle.currentIndex === 0 || bundle.totalCount <= 1;
    if (tweetId && allSucceeded && isWholeTweet) {
      keys.push(`tweet:${tweetId}`);
    }
    if (keys.length === 0) return;
    for (const k of keys) {
      set.delete(k);
      set.add(k);
    }
    while (set.size > MAX_DOWNLOADED_MEDIA_KEYS) {
      const oldest = set.values().next().value;
      if (oldest === undefined) break;
      set.delete(oldest);
    }
    state.downloadedMediaEpoch++;
    saveDownloadedMediaSet(set);
  }

  function isBundleDownloaded(bundle) {
    const set = state.downloadedMediaSet;
    if (!set || set.size === 0 || !bundle) return false;
    const tweetId = getDownloadBundleTweetId(bundle);
    const items = Array.isArray(bundle.items) ? bundle.items : [];
    const isWholeTweet = !bundle.currentIndex || bundle.currentIndex === 0 || bundle.totalCount <= 1;
    if (isWholeTweet && tweetId && set.has(`tweet:${tweetId}`)) {
      return true;
    }
    if (items.length === 0) return false;
    for (let i = 0; i < items.length; i++) {
      const idx = bundle.currentIndex >= 1 ? bundle.currentIndex : i + 1;
      const k = getDownloadMediaItemKey(items[i], tweetId, idx);
      if (!k || !set.has(k)) return false;
    }
    return true;
  }

  function applyDownloadButtonIdleState(btn, bundle, svgWidth) {
    if (!btn) return;
    const baseTip = buildLightboxDownloadTooltip(bundle);
    const done = isBundleDownloaded(bundle);
    const tip = done ? t('dl_done_prefix', { tip: baseTip }) : baseTip;
    btn.classList.remove('xenh-downloaded');
    btn.classList.toggle('xenh-downloaded-done', done);
    if (done) btn.setAttribute('data-xenh-dl-done', '1');
    else btn.removeAttribute('data-xenh-dl-done');
    btn.setAttribute('aria-label', tip);
    btn.setAttribute('data-xenh-tip', tip);
    btn._xenhNeedsHydrateTip = !bundle || !bundle.items || bundle.items.length === 0;
    btn.replaceChildren(createSvgIcon(done ? ICONS.check : ICONS.download, svgWidth));
  }

  async function runMediaDownload(btn, bundle, svgWidth) {
    const items = bundle.items || [];
    if (items.length === 0) {
      showToast(t('dl_none_found'));
      return;
    }
    const tweetUrl = bundle.tweetUrl || '';
    const urlMatch = tweetUrl.match(/(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/i);
    const firstSrcHandle = items[0] && items[0].sourceScreenName ? items[0].sourceScreenName : '';
    const firstSrcId = items[0] && items[0].sourceTweetId ? items[0].sourceTweetId : '';
    const handle =
      (
        firstSrcHandle ||
        (bundle.info && bundle.info.screenName) ||
        (urlMatch && urlMatch[1]) ||
        ''
      ).replace(/[^A-Za-z0-9_-]/g, '') || 'x';
    const tweetId =
      firstSrcId ||
      (bundle.info && bundle.info.tweetId) ||
      (urlMatch && urlMatch[2]) ||
      String(Date.now());
    const activeRunToken = `${tweetId}:${Date.now()}:${Math.random()}`;
    btn._xenhDlRunToken = activeRunToken;
    btn._xenhDlActiveTweetId = tweetId;

    btn.classList.add('xenh-busy');
    btn.setAttribute('data-xenh-tip', t('dl_downloading'));
    let okCount = 0;
    let anyCanceled = false;
    let firstFailedUrl = '';
    const succeededItems = [];
    const isMultiBatch = items.length > 1;
    try {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!isSafeHttpUrl(item && item.url)) continue;
        const itemIndex = bundle.currentIndex >= 1 ? bundle.currentIndex : item.slotIndex || i + 1;
        const suffix =
          bundle.totalCount > 1 && bundle.currentIndex >= 1
            ? `_${bundle.currentIndex}`
            : items.length > 1
              ? `_${i + 1}`
              : '';
        const filename = `${handle}_${tweetId}${suffix}.${item.ext || 'jpg'}`;
        const dlRes = await downloadMediaFile(item.url, filename, item.kind, {
          preferGmDownload: isMultiBatch,
        });
        const ok = Boolean(dlRes && (dlRes === true || dlRes.ok));
        if (ok) {
          okCount++;
          succeededItems.push({ item, index: itemIndex });
        } else {
          if (dlRes && dlRes.canceled) anyCanceled = true;
          if (!firstFailedUrl) firstFailedUrl = item.url;
        }
        if (i + 1 < items.length) {
          // On Firefox, stagger fallback <a download> clicks more generously so items 2..N are not dropped
          const staggerMs = IS_FIREFOX && !(dlRes && dlRes.usedGmDownload) ? 480 : 260;
          await new Promise((r) => setTimeout(r, staggerMs));
        }
      }
    } finally {
      btn.classList.remove('xenh-busy');
    }

    const stillSameButton = btn.isConnected && btn._xenhDlRunToken === activeRunToken;

    if (okCount > 0) {
      recordDownloadedBundle(bundle, succeededItems, okCount === items.length);
      if (stillSameButton) {
        btn.classList.add('xenh-downloaded');
        btn.setAttribute('data-xenh-tip', t('dl_started'));
        btn.replaceChildren(createSvgIcon(ICONS.check, svgWidth));
      }
      const msg =
        items.length > 1
          ? t('dl_started_multi', { ok: okCount, total: items.length })
          : items[0].kind === 'video'
            ? t('dl_started_video')
            : items[0].kind === 'gif'
              ? t('dl_started_gif')
              : t('dl_started_photo');
      if (firstFailedUrl && isSafeHttpUrl(firstFailedUrl)) {
        showToast(msg, t('dl_open_failed'), () =>
          window.open(firstFailedUrl, '_blank', 'noopener,noreferrer')
        );
      } else {
        showToast(msg);
      }
      scheduleScan();
      if (stillSameButton) {
        if (btn._xenhResetTimer) clearTimeout(btn._xenhResetTimer);
        btn._xenhResetTimer = setTimeout(() => {
          btn._xenhResetTimer = 0;
          if (!btn.isConnected || btn._xenhDlRunToken !== activeRunToken) return;
          applyDownloadButtonIdleState(btn, bundle, svgWidth);
        }, 1800);
      }
    } else if (anyCanceled) {
      if (stillSameButton) applyDownloadButtonIdleState(btn, bundle, svgWidth);
    } else {
      if (stillSameButton) applyDownloadButtonIdleState(btn, bundle, svgWidth);
      const openUrl = firstFailedUrl || (items[0] && items[0].url) || '';
      if (isSafeHttpUrl(openUrl)) {
        showToast(t('dl_failed'), t('dl_open_new_tab'), () =>
          window.open(openUrl, '_blank', 'noopener,noreferrer')
        );
      } else {
        showToast(t('dl_failed'));
      }
    }
  }

  /** Shared "copy link" action-bar button (timeline + lightbox). */
  function createCopyButtonWrap({ getUrl, metrics, lightbox }) {
    const { svgWidth, isDetailBar, iconColor } = metrics;
    const wrap = document.createElement('div');
    wrap._xenhOwn = true;
    wrap.className = isDetailBar ? 'xenh-copy-wrap xenh-copy-detail' : 'xenh-copy-wrap';
    wrap.setAttribute('data-xenh-copy-wrap', '1');
    wrap.setAttribute('data-xenh-own', '1');
    if (lightbox) wrap.setAttribute('data-xenh-lightbox-btn', '1');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xenh-copy-btn';
    btn.setAttribute('aria-label', t('copy_link'));
    btn.setAttribute('data-xenh-tip', t('copy_link'));
    btn.style.setProperty('--xenh-icon-color', iconColor);
    btn.appendChild(createSvgIcon(ICONS.link, svgWidth));

    let resetTimer = null;
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      hideHoverTooltip();
      const latestUrl = getUrl();
      if (!latestUrl) {
        showToast(t('copy_link_parse_fail'));
        return;
      }
      const ok = await copyText(latestUrl);
      if (ok) {
        btn.classList.add('xenh-copied');
        btn.setAttribute('data-xenh-tip', t('copied'));
        btn.replaceChildren(createSvgIcon(ICONS.check, svgWidth));
        showToast(t('copied_link'));
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          resetTimer = null;
          if (!btn.isConnected) return;
          btn.classList.remove('xenh-copied');
          btn.setAttribute('data-xenh-tip', t('copy_link'));
          btn.replaceChildren(createSvgIcon(ICONS.link, btn._xenhSvgWidth || svgWidth));
        }, 1500);
      } else {
        showToast(t('copy_perm_fail'));
      }
    });

    wrap.appendChild(btn);
    return wrap;
  }

  /** Shared "download media" action-bar button (timeline + lightbox). */
  function createDownloadButtonWrap({ getBundle, initialBundle, metrics, lightbox }) {
    const { svgWidth, isDetailBar, iconColor } = metrics;

    const wrap = document.createElement('div');
    wrap._xenhOwn = true;
    wrap.className = isDetailBar ? 'xenh-dl-wrap xenh-dl-detail' : 'xenh-dl-wrap';
    wrap.setAttribute('data-xenh-dl-wrap', '1');
    wrap.setAttribute('data-xenh-own', '1');
    if (lightbox) wrap.setAttribute('data-xenh-lightbox-btn', '1');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xenh-dl-btn';
    btn.style.setProperty('--xenh-icon-color', iconColor);
    btn._xenhSvgWidth = svgWidth;
    applyDownloadButtonIdleState(btn, initialBundle, svgWidth);

    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      hideHoverTooltip();
      if (btn.classList.contains('xenh-busy')) return;
      await runMediaDownload(btn, getBundle(), svgWidth);
    });

    wrap.appendChild(btn);
    return wrap;
  }

  function normalizeTweetUrl(href) {
    if (!href) return null;
    try {
      const u = new URL(href, location.origin);
      if (
        u.origin !== location.origin &&
        !/^(?:(?:www|mobile)\.)?(?:x|twitter)\.com$/i.test(u.hostname)
      ) {
        return null;
      }
      const m = u.pathname.match(STATUS_PATH_RE);
      if (!m) return null;
      return `https://x.com/${m[1]}/status/${m[2]}`;
    } catch (_) {
      return null;
    }
  }

  function getTweetUrl(article) {
    const header = article.querySelector('[data-testid="User-Name"]');
    if (header) {
      const headerStatusLink = header.querySelector('a[href*="/status/"]');
      if (headerStatusLink) {
        const u = normalizeTweetUrl(headerStatusLink.getAttribute('href'));
        if (u) return u;
      }
    }
    const timeLinks = article.querySelectorAll('a[href*="/status/"]');
    for (const a of timeLinks) {
      if (a.querySelector('time') && !a.closest('div[role="link"]')) {
        const u = normalizeTweetUrl(a.getAttribute('href'));
        if (u) return u;
      }
    }
    const analyticsLink = article.querySelector('[role="group"] a[href*="/status/"]');
    if (analyticsLink) {
      const u = normalizeTweetUrl(analyticsLink.getAttribute('href'));
      if (u) return u;
    }
    if (STATUS_PATH_RE.test(location.pathname)) {
      if (isFocalTweetArticle(article)) {
        const u = normalizeTweetUrl(location.pathname);
        if (u) return u;
      }
    }
    for (const a of timeLinks) {
      if (!a.closest('div[role="link"], [data-testid="tweetText"]')) {
        const u = normalizeTweetUrl(a.getAttribute('href'));
        if (u) return u;
      }
    }
    return null;
  }

  function isActionBarGroup(group) {
    if (!isElementNode(group)) return false;
    if (group.getAttribute('role') !== 'group') return false;
    // Never match outer layout/carousel wrapper groups containing nested groups, tweets, or media
    if (
      group.querySelector(
        '[role="group"], article[data-testid="tweet"], [data-testid="tweetPhoto"], img[src*="pbs.twimg.com/media/"], video'
      )
    ) {
      return false;
    }
    return Boolean(
      group.querySelector('[data-testid="reply"], [data-testid="like"], [data-testid="unlike"]')
    );
  }

  function findDirectChildByAttr(parent, attr, val) {
    if (!parent) return null;
    for (const ch of parent.children) {
      if (isElementNode(ch) && ch.getAttribute(attr) === val) return ch;
    }
    return null;
  }

  const actionGroupCache = new WeakMap(); // article -> action-bar group

  function findActionGroup(article) {
    const cached = actionGroupCache.get(article);
    if (cached && cached.isConnected && article.contains(cached)) return cached;
    const g = findActionGroupUncached(article);
    if (g) actionGroupCache.set(article, g);
    else actionGroupCache.delete(article);
    return g;
  }

  function findActionGroupUncached(article) {
    const groups = article.querySelectorAll('[role="group"]');
    for (let i = groups.length - 1; i >= 0; i--) {
      const g = groups[i];
      if (isActionBarGroup(g)) {
        return g;
      }
    }
    return null;
  }

  const SHARE_BTN_LABEL_RE = /分享|共享|\bshare\b|共有|공유/i;
  const VIEWS_BTN_LABEL_RE = /次查看|查看帖子分析|\bviews?\b|view post analytics|件の表示|조회/i;
  const SHARE_SVG_PREFIX = 'M12 2.59l5.7 5.7';
  const VIEWS_SVG_PREFIX = 'M8.75 21V3';

  function findShareButtonInGroup(group) {
    if (!group) return null;
    const buttons = group.querySelectorAll('button');
    let menuFallback = null;
    for (const btn of buttons) {
      if (btn.classList.contains('xenh-copy-btn') || btn.classList.contains('xenh-dl-btn')) continue;
      const tid = btn.getAttribute('data-testid') || '';
      if (
        tid === 'reply' ||
        tid === 'retweet' ||
        tid === 'unretweet' ||
        tid === 'like' ||
        tid === 'unlike' ||
        tid === 'bookmark' ||
        tid === 'removeBookmark'
      ) {
        continue;
      }
      const aria = btn.getAttribute('aria-label') || '';
      if (SHARE_BTN_LABEL_RE.test(aria)) return btn;
      const p = btn.querySelector('path');
      const d = p ? p.getAttribute('d') || '' : '';
      if (d.startsWith(SHARE_SVG_PREFIX)) return btn;
      if (btn.getAttribute('aria-haspopup') === 'menu') menuFallback = btn;
    }
    return menuFallback;
  }

  function findViewsButtonInGroup(group) {
    if (!group) return null;
    const direct = group.querySelector(
      'a[href$="/analytics"], a[href*="/analytics"], [data-testid="analyticsButton"]'
    );
    if (direct) return direct;
    const controls = group.querySelectorAll('a, button');
    for (const el of controls) {
      if (el.classList.contains('xenh-copy-btn') || el.classList.contains('xenh-dl-btn')) continue;
      const tid = el.getAttribute('data-testid') || '';
      if (
        tid === 'reply' ||
        tid === 'retweet' ||
        tid === 'unretweet' ||
        tid === 'like' ||
        tid === 'unlike' ||
        tid === 'bookmark' ||
        tid === 'removeBookmark'
      ) {
        continue;
      }
      const aria = el.getAttribute('aria-label') || '';
      if (VIEWS_BTN_LABEL_RE.test(aria)) return el;
      const p = el.querySelector('path');
      const d = p ? p.getAttribute('d') || '' : '';
      if (d.startsWith(VIEWS_SVG_PREFIX)) return el;
    }
    return null;
  }

  function findExclusiveButtonWrapper(btn, group) {
    let cur = btn;
    while (cur && cur.parentElement && cur.parentElement !== group) {
      const parent = cur.parentElement;
      const others = parent.querySelectorAll(
        'button, a[href], [data-xenh-copy-wrap="1"], [data-xenh-dl-wrap="1"]'
      );
      let hasOther = false;
      for (const o of others) {
        if (o !== btn && !nodeContains(btn, o)) {
          hasOther = true;
          break;
        }
      }
      if (hasOther) break;
      cur = parent;
    }
    return cur;
  }

  function tagActionButtonsInGroup(group) {
    if (!group) return;
    // Fast path: tagged wrapper count AND native control count both unchanged.
    const nativeCtrlCount = group.querySelectorAll(
      'button:not(.xenh-copy-btn):not(.xenh-dl-btn), a[href]'
    ).length;
    const prevSig = group.getAttribute('data-xenh-tagged-sig') || '';
    const curTagged = group.querySelectorAll('[data-xenh-tbtn]').length;
    if (prevSig === `${curTagged}:${nativeCtrlCount}` && curTagged > 0) return;

    const markBtn = (el, key) => {
      if (!el) return;
      const wrapper = findExclusiveButtonWrapper(el, group);
      if (wrapper && wrapper.getAttribute('data-xenh-tbtn') !== key) {
        wrapper.setAttribute('data-xenh-tbtn', key);
      }
    };

    markBtn(group.querySelector('[data-testid="reply"]'), 'reply');
    markBtn(group.querySelector('[data-testid="retweet"], [data-testid="unretweet"]'), 'retweet');
    markBtn(group.querySelector('[data-testid="like"], [data-testid="unlike"]'), 'like');
    markBtn(findViewsButtonInGroup(group), 'views');
    markBtn(group.querySelector('[data-testid="bookmark"], [data-testid="removeBookmark"]'), 'bookmark');
    markBtn(findShareButtonInGroup(group), 'share');
    const nextTagged = group.querySelectorAll('[data-xenh-tbtn]').length;
    group.setAttribute('data-xenh-tagged-sig', `${nextTagged}:${nativeCtrlCount}`);
  }

  // Metrics only depend on the kind of action bar (timeline / focal-detail / lightbox), theme and
  // root font size, but computing them costs getComputedStyle/getBoundingClientRect calls.
  const actionBarMetricsCache = new Map();

  function isElementVisibleForMetric(el) {
    if (!el || !el.isConnected) return false;
    if (el.closest && el.closest('[data-xenh-own="1"]')) return false;
    try {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return Boolean(r && (r.width > 0 || r.height > 0));
    } catch (_) {
      return false;
    }
  }

  function measureSvgPx(svg) {
    if (!svg || !svg.isConnected) return '';
    if (svg.closest && svg.closest('[data-xenh-own="1"]')) return '';
    try {
      const cs = getComputedStyle(svg);
      if (cs.display === 'none' || cs.visibility === 'hidden') return '';
      const r = svg.getBoundingClientRect();
      if (r && r.width >= 10 && r.width <= 48) {
        return `${Math.round(r.width * 100) / 100}px`;
      }
      if (r && r.height >= 10 && r.height <= 48) {
        return `${Math.round(r.height * 100) / 100}px`;
      }
      const w = parseFloat(cs.width);
      if (Number.isFinite(w) && w >= 10 && w <= 48) return `${Math.round(w * 100) / 100}px`;
      const h = parseFloat(cs.height);
      if (Number.isFinite(h) && h >= 10 && h <= 48) return `${Math.round(h * 100) / 100}px`;
    } catch (_) {}
    return '';
  }

  function getActionBarKind(group, isFocalHint) {
    // Check tweet articles BEFORE dialog: the media lightbox dialog also contains a right-hand
    // thread column with regular <article data-testid="tweet"> items (gray icons), which must
    // not share the cache key of the lightbox overlay's own bottom action bar (white icons).
    const article = group.closest('article[data-testid="tweet"]');
    if (article) {
      if (typeof isFocalHint === 'boolean') return isFocalHint ? 'detail' : 'timeline';
      if (STATUS_PATH_RE.test(location.pathname) && isFocalTweetArticle(article)) {
        return 'detail';
      }
      return 'timeline';
    }
    if (group.closest('[role="dialog"]')) return 'lightbox';
    return 'timeline';
  }

  function getActionBarMetrics(group, isFocalHint) {
    const kind = getActionBarKind(group, isFocalHint);
    const cacheKey = `${kind}|${getThemePalette().mode}|${getRootFontSizeKey()}`;
    const hit = actionBarMetricsCache.get(cacheKey);
    if (hit) return hit;
    const computed = computeActionBarMetrics(group, kind);
    // Only cache values that came from real rendered elements (not fallbacks during mount).
    if (computed.measured) actionBarMetricsCache.set(cacheKey, computed);
    return computed;
  }

  function computeActionBarMetrics(group, precomputedKind) {
    const kind = precomputedKind || getActionBarKind(group);
    const isLightbox = kind === 'lightbox';
    const bookmarkBtn = group.querySelector('[data-testid="bookmark"]');
    const anyBookmarkBtn =
      bookmarkBtn || group.querySelector('[data-testid="removeBookmark"]');
    const shareBtn = findShareButtonInGroup(group);
    const replyBtn = group.querySelector('[data-testid="reply"]');
    const retweetBtn = group.querySelector('[data-testid="retweet"], [data-testid="unretweet"]');
    const likeBtn = group.querySelector('[data-testid="like"], [data-testid="unlike"]');
    const viewsBtn = findViewsButtonInGroup(group);

    // Measure ONLY visible native SVGs so hiding Bookmark/Share/Reply in Firefox never yields
    // getComputedStyle(hiddenSvg).width === "auto" (which would collapse icons to 0x0).
    const svgCandidates = [
      anyBookmarkBtn && anyBookmarkBtn.querySelector('svg'),
      shareBtn && shareBtn.querySelector('svg'),
      replyBtn && replyBtn.querySelector('svg'),
      retweetBtn && retweetBtn.querySelector('svg'),
      likeBtn && likeBtn.querySelector('svg'),
      viewsBtn && viewsBtn.querySelector('svg'),
    ];
    let svgWidth = '';
    for (const cand of svgCandidates) {
      if (!cand) continue;
      const measuredPx = measureSvgPx(cand);
      if (measuredPx) {
        svgWidth = measuredPx;
        break;
      }
    }
    if (!svgWidth) {
      for (const svg of group.querySelectorAll('svg')) {
        const measuredPx = measureSvgPx(svg);
        if (measuredPx) {
          svgWidth = measuredPx;
          break;
        }
      }
    }
    const sizeMeasured = Boolean(svgWidth);
    if (!svgWidth) {
      svgWidth = kind === 'detail' || isLightbox ? '22.5px' : '18.75px';
    }
    const isDetailBar = kind === 'detail' || parseFloat(svgWidth) >= 21;

    // Sample visible neutral (non-toggled) controls first so a bookmarked button (blue) never
    // pollutes the cached icon color.
    const neutralBtns = [
      shareBtn,
      replyBtn,
      bookmarkBtn,
      viewsBtn,
      group.querySelector('[data-testid="retweet"]'),
      group.querySelector('[data-testid="like"]'),
    ];
    const colorCandidates = [];
    for (const b of neutralBtns) {
      if (!b || !isElementVisibleForMetric(b)) continue;
      const bSvg = b.querySelector('svg');
      if (bSvg) colorCandidates.push(bSvg);
      if (b.firstElementChild) colorCandidates.push(b.firstElementChild);
      colorCandidates.push(b);
    }
    // Fallback to any native button color even if all neutral ones were hidden
    if (colorCandidates.length === 0) {
      colorCandidates.push(
        shareBtn && shareBtn.querySelector('svg'),
        replyBtn && replyBtn.querySelector('svg'),
        bookmarkBtn && bookmarkBtn.querySelector('svg'),
        group.querySelector('button:not(.xenh-copy-btn):not(.xenh-dl-btn)')?.firstElementChild
      );
    }
    let iconColor = isLightbox ? 'rgb(255, 255, 255)' : getThemePalette().muted;
    let colorMeasured = false;
    for (const el of colorCandidates) {
      if (!el) continue;
      try {
        const c = getComputedStyle(el).color;
        if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') {
          iconColor = c;
          colorMeasured = true;
          break;
        }
      } catch (_) {}
    }

    const measured = sizeMeasured && parseFloat(svgWidth) > 0 && colorMeasured;
    return { svgWidth, isDetailBar, iconColor, measured };
  }

  function ensureActionBarButtonOrder(group) {
    if (!group) return;
    // Strictly inspect DIRECT children only — never steal buttons from nested containers!
    const copyWrap = findDirectChildByAttr(group, 'data-xenh-copy-wrap', '1');
    const dlWrap = findDirectChildByAttr(group, 'data-xenh-dl-wrap', '1');
    if (!copyWrap && !dlWrap) return;

    // Enforce rightmost order: ... [书签] [分享] [复制链接] [下载]
    if (copyWrap && dlWrap) {
      if (group.lastElementChild !== dlWrap || dlWrap.previousElementSibling !== copyWrap) {
        group.appendChild(copyWrap);
        group.appendChild(dlWrap);
      }
    } else if (copyWrap) {
      if (group.lastElementChild !== copyWrap) {
        group.appendChild(copyWrap);
      }
    } else if (dlWrap) {
      if (group.lastElementChild !== dlWrap) {
        group.appendChild(dlWrap);
      }
    }
  }

  function injectCopyButton(article, group, fiberInfo, isFocalHint) {
    if (!state.config.enableCopyBtn) return;
    group = group || findActionGroup(article);
    if (!group) return;
    const existingWrap = findDirectChildByAttr(group, 'data-xenh-copy-wrap', '1');
    if (existingWrap) {
      const styleSig = `${getThemePalette().mode}|${getRootFontSizeKey()}`;
      if (existingWrap._xenhStyleSig !== styleSig) {
        existingWrap._xenhStyleSig = styleSig;
        const m = getActionBarMetrics(group, isFocalHint);
        const btn = existingWrap.querySelector('.xenh-copy-btn');
        if (btn) {
          btn.style.setProperty('--xenh-icon-color', m.iconColor);
          btn._xenhSvgWidth = m.svgWidth;
          const svg = btn.querySelector('svg');
          if (svg) {
            svg.style.width = m.svgWidth;
            svg.style.height = m.svgWidth;
          }
        }
      }
      ensureActionBarButtonOrder(group);
      return;
    }

    const resolveUrl = () => {
      const domUrl = getTweetUrl(article);
      if (domUrl) return domUrl;
      const meta = getTweetMeta(article);
      if (meta && meta.screenName && meta.tweetId) {
        return `https://x.com/${meta.screenName}/status/${meta.tweetId}`;
      }
      return null;
    };
    const tweetUrl = resolveUrl() || (fiberInfo && fiberInfo.screenName && fiberInfo.tweetId ? `https://x.com/${fiberInfo.screenName}/status/${fiberInfo.tweetId}` : null);
    if (!tweetUrl) return;

    const metrics = getActionBarMetrics(group, isFocalHint);
    const wrap = createCopyButtonWrap({
      getUrl: resolveUrl,
      metrics,
      lightbox: false,
    });
    wrap._xenhStyleSig = `${getThemePalette().mode}|${getRootFontSizeKey()}`;
    const btn = wrap.querySelector('.xenh-copy-btn');
    if (btn) btn._xenhSvgWidth = metrics.svgWidth;

    const dlWrap = findDirectChildByAttr(group, 'data-xenh-dl-wrap', '1');
    if (dlWrap && dlWrap.parentElement === group) {
      group.insertBefore(wrap, dlWrap);
    } else {
      group.appendChild(wrap);
    }
    ensureActionBarButtonOrder(group);
  }

  function buildDownloadTooltip(mediaItems) {
    if (!mediaItems || mediaItems.length === 0) return t('dl_media');
    if (mediaItems.length > 1) return t('dl_all_media', { n: mediaItems.length });
    if (mediaItems[0].kind === 'video') return t('dl_video');
    if (mediaItems[0].kind === 'gif') return t('dl_gif');
    return t('dl_orig_photo');
  }

  function buildTimelineDownloadBundle(article, fallbackInfo) {
    const info = getTweetMeta(article) || fallbackInfo || null;
    const items = extractTweetMediaItems(article, info);
    return {
      items,
      currentIndex: 0,
      totalCount: items.length,
      info,
      tweetUrl: getTweetUrl(article) || '',
    };
  }

  function injectDownloadButton(article, fiberInfo, group, isFocalHint, domHasMediaHint) {
    if (!state.config.enableMediaDownloadBtn) return;
    group = group || findActionGroup(article);
    if (!group) return;
    const domHasMedia = typeof domHasMediaHint === 'boolean' ? domHasMediaHint : hasTweetMediaInDom(article);
    const hasMedia = domHasMedia || Boolean(fiberInfo && fiberInfo.media && fiberInfo.media.length);
    const existingWrap = findDirectChildByAttr(group, 'data-xenh-dl-wrap', '1');
    if (existingWrap) {
      if (!hasMedia) {
        existingWrap.remove();
        return;
      }
      const existingBtn = existingWrap.querySelector('.xenh-dl-btn');
      if (existingBtn) {
        const styleSig = `${getThemePalette().mode}|${getRootFontSizeKey()}`;
        if (existingWrap._xenhStyleSig !== styleSig) {
          existingWrap._xenhStyleSig = styleSig;
          const m = getActionBarMetrics(group, isFocalHint);
          existingBtn.style.setProperty('--xenh-icon-color', m.iconColor);
          existingBtn._xenhSvgWidth = m.svgWidth;
          const svg = existingBtn.querySelector('svg');
          if (svg) {
            svg.style.width = m.svgWidth;
            svg.style.height = m.svgWidth;
          }
        }
        let tweetId = (fiberInfo && fiberInfo.tweetId) || '';
        if (!tweetId) {
          const tweetUrl = getTweetUrl(article) || '';
          tweetId = (tweetUrl.match(/\/status\/(\d+)/i) || [])[1] || '';
        }
        // If React recycled this article for a different tweet mid-reset-timer, cancel stale timer immediately
        if (
          existingBtn.classList.contains('xenh-downloaded') &&
          tweetId &&
          existingBtn._xenhDlActiveTweetId &&
          existingBtn._xenhDlActiveTweetId !== tweetId
        ) {
          if (existingBtn._xenhResetTimer) {
            clearTimeout(existingBtn._xenhResetTimer);
            existingBtn._xenhResetTimer = 0;
          }
          existingBtn._xenhDlRunToken = '';
          existingBtn.classList.remove('xenh-downloaded');
        }
        if (
          !existingBtn.classList.contains('xenh-busy') &&
          !existingBtn.classList.contains('xenh-downloaded')
        ) {
          const syncKey = `${tweetId}|${state.downloadedMediaEpoch}`;
          const needsHydrateTip = Boolean(existingBtn._xenhNeedsHydrateTip);
          if (existingBtn._xenhDlSyncKey !== syncKey || needsHydrateTip) {
            existingBtn._xenhDlSyncKey = syncKey;
            const bundle = buildTimelineDownloadBundle(article, fiberInfo);
            applyDownloadButtonIdleState(existingBtn, bundle, existingBtn._xenhSvgWidth || '18.75px');
          }
        }
      }
      ensureActionBarButtonOrder(group);
      return;
    }

    // Cheap DOM check first: text-only tweets never pay for fiber media extraction.
    if (!hasMedia) return;
    const initialMedia = extractTweetMediaItems(article, fiberInfo);
    if (initialMedia.length === 0 && !domHasMedia) return;

    const tweetUrl =
      (fiberInfo && fiberInfo.screenName && fiberInfo.tweetId
        ? `https://x.com/${fiberInfo.screenName}/status/${fiberInfo.tweetId}`
        : getTweetUrl(article)) || '';
    const initialBundle = {
      items: initialMedia,
      currentIndex: 0,
      totalCount: initialMedia.length,
      info: fiberInfo || null,
      tweetUrl,
    };
    const metrics = getActionBarMetrics(group, isFocalHint);
    const wrap = createDownloadButtonWrap({
      getBundle: () => buildTimelineDownloadBundle(article, null),
      initialBundle,
      metrics,
      lightbox: false,
    });
    wrap._xenhStyleSig = `${getThemePalette().mode}|${getRootFontSizeKey()}`;
    const btn = wrap.querySelector('.xenh-dl-btn');
    if (btn) {
      const tweetId = getDownloadBundleTweetId(initialBundle);
      btn._xenhDlSyncKey = `${tweetId}|${state.downloadedMediaEpoch}`;
    }
    group.appendChild(wrap);
    ensureActionBarButtonOrder(group);
  }

  function isUserBlockedNow(info) {
    if (!info || !info.userId) return false;
    if (state.unblockedInSession.has(info.userId)) return false;
    return state.blockedUserIds.has(info.userId) || info.blocking === true;
  }

  function syncBlockButtonState(btn, info) {
    const handleLabel = info.screenName ? `@${info.screenName}` : info.userId;
    const blocked = isUserBlockedNow(info);
    const tipText = blocked
      ? t('unblock_user', { handle: handleLabel })
      : t('block_user', { handle: handleLabel });
    if (btn.getAttribute('data-xenh-block-uid') !== info.userId) {
      btn.setAttribute('data-xenh-block-uid', info.userId);
    }
    if (btn.classList.contains('xenh-blocked') !== blocked) btn.classList.toggle('xenh-blocked', blocked);
    if (btn.getAttribute('data-xenh-tip') !== tipText) {
      btn.setAttribute('aria-label', tipText);
      btn.setAttribute('data-xenh-tip', tipText);
    }
  }

  let blockBtnStyleCache = null; // { svgWidth, iconColor, theme }

  function injectBlockButton(article, info, self) {
    if (!state.config.enableQuickBlockBtn) return;
    if (!info || !info.userId) return;

    // Never show quick-block button on your own tweets
    const myUid = self ? self.uid : getLoggedInUserId();
    const myHandle = self ? self.handle : getLoggedInHandle();
    const caret = article.querySelector('[data-testid="caret"]');
    const isSelf =
      (myUid && info.userId === myUid) ||
      (myHandle && info.screenName && info.screenName.toLowerCase() === myHandle);

    // Verified DOM structure on both normal tweets and promoted ads:
    // d2 (flex row) > d1 (div) > d0 (div) > button[data-testid="caret"]
    const d0 = caret ? caret.parentElement : null;
    const d1 = d0 ? d0.parentElement : null;
    const d2 = d1 ? d1.parentElement : null;
    const existingWrap =
      (d2 && d2.querySelector('[data-xenh-block-wrap="1"]')) ||
      article.querySelector('[data-xenh-block-wrap="1"]');
    if (isSelf || !caret) {
      // The article node may have been recycled from someone else's tweet.
      if (existingWrap) existingWrap.remove();
      return;
    }
    if (!d1 || !d2) return;
    if (existingWrap) {
      // React may reuse this article for another tweet: keep uid / tooltip / state / style current.
      const existingBtn = existingWrap.querySelector('.xenh-block-btn');
      if (existingBtn && !existingBtn.classList.contains('xenh-busy')) {
        syncBlockButtonState(existingBtn, info);
      }
      const styleSig = `${getThemePalette().mode}|${getRootFontSizeKey()}`;
      if (existingBtn && existingWrap._xenhStyleSig !== styleSig) {
        existingWrap._xenhStyleSig = styleSig;
        const c = blockBtnStyleCache && blockBtnStyleCache.iconColor ? blockBtnStyleCache.iconColor : getThemePalette().muted;
        const w = blockBtnStyleCache && blockBtnStyleCache.svgWidth ? blockBtnStyleCache.svgWidth : '18.75px';
        existingBtn.style.setProperty('--xenh-icon-color', c);
        const svg = existingBtn.querySelector('svg');
        if (svg) {
          svg.style.width = w;
          svg.style.height = w;
        }
      }
      return;
    }

    const themeMode = getThemePalette().mode;
    const rootFs = getRootFontSizeKey();
    if (
      !blockBtnStyleCache ||
      blockBtnStyleCache.theme !== themeMode ||
      blockBtnStyleCache.rootFs !== rootFs
    ) {
      const caretSvg = caret.querySelector('svg');
      const caretIconHost = caret.firstElementChild;
      const measuredPx = measureSvgPx(caretSvg);
      const svgWidth = measuredPx || '18.75px';
      let iconColor = getThemePalette().muted;
      let colorMeasured = false;
      for (const el of [caretSvg, caretIconHost, caret]) {
        if (!el) continue;
        try {
          const c = getComputedStyle(el).color;
          if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') {
            iconColor = c;
            colorMeasured = true;
            break;
          }
        } catch (_) {}
      }
      const style = { svgWidth, iconColor, theme: themeMode, rootFs };
      if (measuredPx && colorMeasured) blockBtnStyleCache = style;
      else {
        blockBtnStyleCache = null;
        injectBlockButtonWithStyle(article, info, caret, d1, d2, style);
        return;
      }
    }
    injectBlockButtonWithStyle(article, info, caret, d1, d2, blockBtnStyleCache);
  }

  function injectBlockButtonWithStyle(article, info, caret, d1, d2, style) {
    const wrap = document.createElement('div');
    wrap._xenhOwn = true;
    wrap.className = 'xenh-block-wrap';
    wrap.setAttribute('data-xenh-block-wrap', '1');
    wrap.setAttribute('data-xenh-own', '1');
    wrap._xenhStyleSig = `${style.theme || getThemePalette().mode}|${style.rootFs || getRootFontSizeKey()}`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xenh-block-btn';
    btn.style.setProperty('--xenh-icon-color', style.iconColor);
    btn.appendChild(createSvgIcon(ICONS.block, style.svgWidth));
    syncBlockButtonState(btn, info);

    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      hideHoverTooltip();
      // Never fall back to initial closure `info` — React recycles <article> across tweets
      const latest = getTweetMeta(article);
      if (!latest || !latest.userId) return;
      btn.classList.add('xenh-busy');
      try {
        if (isUserBlockedNow(latest)) {
          await executeUnblockUser(latest);
        } else {
          await executeBlockUser(latest, 'manual');
        }
      } finally {
        btn.classList.remove('xenh-busy');
      }
    });

    wrap.appendChild(btn);
    d2.insertBefore(wrap, d1);
  }

  const GROK_EXPLAIN_LABEL_RE = /grok|解释|explain|説明|설명/i;

  function tagGrokExplainButton(article) {
    const caret = article.querySelector('[data-testid="caret"]');
    if (!caret) return;
    const d2 = caret.parentElement?.parentElement?.parentElement;
    const d3 = d2?.parentElement;
    if (!d2 || !d3) return;
    for (const child of d3.children) {
      if (child === d2) continue;
      const btn = child.querySelector('button');
      const isGrok =
        Boolean(btn) &&
        btn.getAttribute('data-testid') !== 'caret' &&
        !btn.classList.contains('xenh-block-btn') &&
        GROK_EXPLAIN_LABEL_RE.test(btn.getAttribute('aria-label') || '');
      if (isGrok) {
        if (!child.hasAttribute('data-xenh-grok-explain')) {
          child.setAttribute('data-xenh-grok-explain', '1');
        }
      } else if (child.hasAttribute('data-xenh-grok-explain')) {
        child.removeAttribute('data-xenh-grok-explain');
      }
    }
  }

  const MEDIA_VIEWER_PATH_RE = /^\/(i\/web|[^/]+)\/status\/(\d+)\/(photo|video)\/(\d+)\/?$/i;

  function getLightboxTweetUrl(dialog, group) {
    const fromRoute = normalizeTweetUrl(location.pathname);
    if (fromRoute) return fromRoute;
    const analyticsLink = group && group.querySelector('a[href*="/status/"]');
    if (analyticsLink) {
      const u = normalizeTweetUrl(analyticsLink.getAttribute('href'));
      if (u) return u;
    }
    const dialogArticle = dialog && dialog.querySelector('article[data-testid="tweet"]');
    if (dialogArticle) {
      const u = getTweetUrl(dialogArticle);
      if (u) return u;
    }
    return null;
  }

  function getLightboxFiberInfo(dialog, group, tweetUrl) {
    const idM = tweetUrl ? tweetUrl.match(/\/status\/(\d+)/) : null;
    const wantId = idM ? idM[1] : '';
    if (dialog) {
      const dialogArticles = dialog.querySelectorAll('article[data-testid="tweet"]');
      let firstArtMeta = null;
      for (const art of dialogArticles) {
        const fromArt = getTweetMeta(art);
        if (!fromArt) continue;
        if (!firstArtMeta) firstArtMeta = fromArt;
        if (!wantId || fromArt.tweetId === wantId) return fromArt;
      }
      if (!wantId && firstArtMeta) return firstArtMeta;
    }
    // The media viewer's action bar is rendered by a component that receives the tweet as a prop,
    // so walking up from the group / dialog fiber finds it (works with the right panel collapsed).
    for (const node of [group, dialog]) {
      if (!node) continue;
      const fromNode = getTweetMeta(node);
      if (fromNode && (!wantId || fromNode.tweetId === wantId)) return fromNode;
    }
    // Fallback: match the tweet card in the underlying page by status id / canonical URL.
    if (tweetUrl) {
      const articles = document.querySelectorAll('article[data-testid="tweet"]');
      for (const a of articles) {
        if (dialog && dialog.contains(a)) continue;
        const meta = getTweetMeta(a);
        if (meta && wantId && meta.tweetId === wantId) return meta;
      }
      for (const a of articles) {
        if (dialog && dialog.contains(a)) continue;
        if (getTweetUrl(a) === tweetUrl) {
          const fromBg = getTweetMeta(a);
          if (fromBg) return fromBg;
        }
      }
    }
    return null;
  }

  function extractLightboxMediaBundle(dialog, group, tweetUrl) {
    const info = getLightboxFiberInfo(dialog, group, tweetUrl);
    const out = [];
    const seen = new Set();
    const pushUnique = (item) => {
      if (!item || !item.url || seen.has(item.url)) return;
      seen.add(item.url);
      out.push(item);
    };

    if (info && Array.isArray(info.media)) {
      for (const m of info.media) pushUnique(m);
    }
    if (out.length === 0 && dialog) {
      for (const m of extractVideoFromPlayerFiber(dialog)) pushUnique(m);
    }
    if (out.length === 0 && dialog) {
      const imgs = dialog.querySelectorAll('img[src*="pbs.twimg.com/media/"]');
      for (const img of imgs) {
        if (
          img.closest &&
          img.closest('article[data-testid="tweet"], [data-testid="Tweet-User-Avatar"]')
        ) {
          continue;
        }
        const src = img.getAttribute('src') || '';
        if (!src || src.includes('/emoji/') || src.includes('profile_images')) continue;
        pushUnique(buildOrigPhotoRecord(src, ''));
      }
      const videos = dialog.querySelectorAll(
        'video[src*="video.twimg.com"], video source[src*="video.twimg.com"]'
      );
      for (const v of videos) {
        if (v.closest && v.closest('article[data-testid="tweet"]')) continue;
        const src = v.getAttribute('src') || '';
        if (src && !src.startsWith('blob:')) {
          pushUnique({ kind: 'video', url: src, ext: 'mp4', mediaId: '' });
        }
      }
    }

    const mediaRouteM = location.pathname.match(MEDIA_VIEWER_PATH_RE);
    const routeIndex = mediaRouteM ? Number(mediaRouteM[4]) : 0;
    if (out.length > 0 && routeIndex >= 1) {
      let picked = out.find((m) => m && m.slotIndex === routeIndex) || null;
      if (!picked && dialog) {
        const imgs = dialog.querySelectorAll('img[src*="pbs.twimg.com/media/"]:not([data-testid])');
        let visibleImg = null;
        for (const im of imgs) {
          if (im.closest && im.closest('article[data-testid="tweet"]')) continue;
          visibleImg = im;
          break;
        }
        const visKey = visibleImg ? getTwitterMediaKey(visibleImg.getAttribute('src') || '') : '';
        if (visKey) {
          picked = out.find((m) => getTwitterMediaKey(m.url) === visKey) || null;
        }
      }
      if (!picked && routeIndex <= out.length) {
        picked = out[routeIndex - 1];
      }
      if (picked) {
        const totalSlots = Math.max(
          out.length,
          ...out.map((m) => (m && Number(m.slotIndex)) || 0)
        );
        return {
          items: [picked],
          currentIndex: routeIndex,
          totalCount: totalSlots,
          info,
          tweetUrl: tweetUrl || '',
        };
      }
    }
    return {
      items: out,
      currentIndex: 0,
      totalCount: out.length,
      info,
      tweetUrl: tweetUrl || '',
    };
  }

  function buildLightboxDownloadTooltip(bundle) {
    if (!bundle || !bundle.items || bundle.items.length === 0) return t('dl_media');
    if (bundle.totalCount > 1 && bundle.currentIndex >= 1) {
      const k = bundle.items[0].kind;
      const key = k === 'video' ? 'dl_cur_video' : k === 'gif' ? 'dl_cur_gif' : 'dl_cur_photo';
      return t(key, { i: bundle.currentIndex, total: bundle.totalCount });
    }
    return buildDownloadTooltip(bundle.items);
  }

  function injectLightboxCopyButton(dialog, group) {
    if (!state.config.enableCopyBtn) return;
    if (findDirectChildByAttr(group, 'data-xenh-copy-wrap', '1')) {
      ensureActionBarButtonOrder(group);
      return;
    }

    const tweetUrl = getLightboxTweetUrl(dialog, group);
    if (!tweetUrl) return;

    const wrap = createCopyButtonWrap({
      getUrl: () => getLightboxTweetUrl(dialog, group) || tweetUrl,
      metrics: getActionBarMetrics(group),
      lightbox: true,
    });

    const dlWrap = findDirectChildByAttr(group, 'data-xenh-dl-wrap', '1');
    if (dlWrap && dlWrap.parentElement === group) {
      group.insertBefore(wrap, dlWrap);
    } else {
      group.appendChild(wrap);
    }
    ensureActionBarButtonOrder(group);
  }

  function injectLightboxDownloadButton(dialog, group) {
    if (!state.config.enableMediaDownloadBtn) return;

    const tweetUrl = getLightboxTweetUrl(dialog, group);
    const existingWrap = findDirectChildByAttr(group, 'data-xenh-dl-wrap', '1');
    if (existingWrap) {
      const existingBtn = existingWrap.querySelector('.xenh-dl-btn');
      if (existingBtn && !existingBtn.classList.contains('xenh-busy')) {
        const routeKey = location.pathname;
        const routeChanged = existingBtn.getAttribute('data-xenh-route') !== routeKey;
        const epochChanged = existingBtn._xenhDlEpoch !== state.downloadedMediaEpoch;
        if (routeChanged || (epochChanged && !existingBtn.classList.contains('xenh-downloaded'))) {
          if (routeChanged && existingBtn._xenhResetTimer) {
            clearTimeout(existingBtn._xenhResetTimer);
            existingBtn._xenhResetTimer = 0;
          }
          existingBtn.setAttribute('data-xenh-route', routeKey);
          existingBtn._xenhDlEpoch = state.downloadedMediaEpoch;
          const bundle = extractLightboxMediaBundle(dialog, group, tweetUrl);
          applyDownloadButtonIdleState(existingBtn, bundle, existingBtn._xenhSvgWidth || '22.5px');
        }
      }
      ensureActionBarButtonOrder(group);
      return;
    }

    const initialBundle = extractLightboxMediaBundle(dialog, group, tweetUrl);
    if (initialBundle.items.length === 0 && !hasTweetMediaInDom(dialog)) return;

    const wrap = createDownloadButtonWrap({
      getBundle: () => {
        const latestUrl = getLightboxTweetUrl(dialog, group) || tweetUrl || '';
        return extractLightboxMediaBundle(dialog, group, latestUrl);
      },
      initialBundle,
      metrics: getActionBarMetrics(group),
      lightbox: true,
    });
    const btn = wrap.querySelector('.xenh-dl-btn');
    if (btn) {
      btn.setAttribute('data-xenh-route', location.pathname);
      btn._xenhDlEpoch = state.downloadedMediaEpoch;
    }
    group.appendChild(wrap);
    ensureActionBarButtonOrder(group);
  }

  let lightboxButtonsMayExist = false;

  function scanMediaLightboxDialogs() {
    if (!MEDIA_VIEWER_PATH_RE.test(location.pathname)) {
      if (lightboxButtonsMayExist) {
        lightboxButtonsMayExist = false;
        document.querySelectorAll('[data-xenh-lightbox-btn="1"]').forEach((el) => el.remove());
      }
      return;
    }

    const dialogs = document.querySelectorAll('[aria-modal="true"][role="dialog"], [role="dialog"]');
    for (const dialog of dialogs) {
      if (
        !isElementNode(dialog) ||
        dialog.id === 'xenh-panel-modal' ||
        dialog.id === 'xenh-confirm-modal'
      ) {
        continue;
      }
      const groups = dialog.querySelectorAll('[role="group"]');
      for (const group of groups) {
        if (group.closest && group.closest('article[data-testid="tweet"]')) continue;
        if (!isActionBarGroup(group)) continue;
        tagActionButtonsInGroup(group);
        lightboxButtonsMayExist = true;
        if (state.config.enableCopyBtn) {
          injectLightboxCopyButton(dialog, group);
        }
        if (state.config.enableMediaDownloadBtn) {
          injectLightboxDownloadButton(dialog, group);
        }
      }
    }
  }

  /**
   * Process ONE tweet article. Idempotent and cheap on repeat visits (cached fiber key, action
   * group, metrics and per-tweet media), so it can be re-run whenever the article mutates.
   * `ctx` carries per-pass values (logged-in identity, route facts) computed once per batch.
   */
  const articleMemoMap = new WeakMap();

  function readQuickArticleDomStamp(article) {
    const header = article.querySelector('[data-testid="User-Name"]');
    const link = header && header.querySelector('a[href*="/status/"]');
    if (link) {
      const href = link.getAttribute('href') || '';
      if (href) return href;
    }
    // Focal tweets and promoted ads lack a header status link: derive a fast deterministic stamp
    const timeEl = article.querySelector('time');
    const timeVal = timeEl ? timeEl.getAttribute('datetime') || '' : '';
    const headerTxt = header ? (header.textContent || '').slice(0, 64) : '';
    const textEl = article.querySelector('[data-testid="tweetText"]');
    const textSnip = textEl ? (textEl.textContent || '').slice(0, 48) : '';
    return headerTxt || timeVal || textSnip ? `fb:${headerTxt}|${timeVal}|${textSnip}` : '';
  }

  /**
   * Process ONE tweet article. Idempotent and cheap on repeat visits (cached fiber key, action
   * group, metrics and per-tweet media), so it can be re-run whenever the article mutates.
   * `ctx` carries per-pass values (logged-in identity, route facts) computed once per batch.
   */
  function processArticle(article, ctx) {
    if (!article || !article.isConnected) return;
    const cfg = state.config;

    // Fast-path for the periodic 2s safety-net pass: if the article was NOT dirtied by a DOM
    // mutation and its status link + ALL enabled injected controls match our memoized pass
    // signature, skip the React fiber walk and sensitive button scan completely.
    if (ctx.safetyNet) {
      const memo = articleMemoMap.get(article);
      if (memo && memo.passSig === ctx.passSig && memo.domStamp) {
        const curStamp = readQuickArticleDomStamp(article);
        if (curStamp === memo.domStamp) {
          const cachedGroup = actionGroupCache.get(article);
          const groupLive = Boolean(
            cachedGroup && cachedGroup.isConnected && article.contains(cachedGroup)
          );
          const copyOk =
            !cfg.enableCopyBtn ||
            (groupLive && Boolean(findDirectChildByAttr(cachedGroup, 'data-xenh-copy-wrap', '1')));
          const dlHasWrap =
            groupLive && Boolean(findDirectChildByAttr(cachedGroup, 'data-xenh-dl-wrap', '1'));
          const dlOk =
            !cfg.enableMediaDownloadBtn ||
            dlHasWrap ||
            (!memo.hadMedia && !hasTweetMediaInDom(article));
          const blockOk =
            !cfg.enableQuickBlockBtn ||
            memo.isSelf ||
            Boolean(article.querySelector('[data-xenh-block-wrap="1"]'));
          if (copyOk && dlOk && blockOk) {
            if (cfg.forceMaxMediaQuality) {
              upgradeMediaQualityIn(article, memo.imgTarget);
            }
            return;
          }
        }
      }
    }

    if (cfg.hideGrokExplainBtn || (cfg.hiddenTweetButtons && cfg.hiddenTweetButtons.grok_explain)) {
      tagGrokExplainButton(article);
    }
    const group = findActionGroup(article);
    if (group && cfg.hiddenTweetButtons && Object.keys(cfg.hiddenTweetButtons).length > 0) {
      tagActionButtonsInGroup(group);
    }

    const info = getTweetMeta(article);
    const isFocal = ctx.isDetailPage ? isFocalTweetArticle(article, info) : false;
    const imgTarget = isFocal ? 'orig' : 'large';
    const domHasMedia = cfg.enableMediaDownloadBtn ? hasTweetMediaInDom(article) : false;

    if (group && cfg.enableCopyBtn) injectCopyButton(article, group, info, isFocal);
    if (group && cfg.enableMediaDownloadBtn) {
      injectDownloadButton(article, info, group, isFocal, domHasMedia);
    }
    if (cfg.forceMaxMediaQuality) upgradeMediaQualityIn(article, imgTarget);
    if (ctx.sensitiveActive) scanSensitiveButtonsInScope(article);

    const cell = article.closest('[data-testid="cellInnerDiv"]');
    if (!info) {
      // Clear stale hidden marker on recycled cells even when hideBlockedTweetsInDom is enabled
      if (cell && cell.classList.contains('xenh-blocked-tweet-cell')) {
        cell.classList.remove('xenh-blocked-tweet-cell');
        cell.removeAttribute('data-xenh-blocked-uid');
      }
      return;
    }

    if (cfg.enableQuickBlockBtn) injectBlockButton(article, info, ctx.self);

    // Hide already-blocked users' tweets if configured (never the focal tweet of a status page),
    // and clean up stale hidden markers when X recycles a virtualized cellInnerDiv.
    const shouldHideCell =
      Boolean(cfg.hideBlockedTweetsInDom && info.userId && isUserBlockedNow(info)) && !isFocal;
    if (cell) {
      if (shouldHideCell) {
        cell.classList.add('xenh-blocked-tweet-cell');
        cell.setAttribute('data-xenh-blocked-uid', info.userId);
      } else if (cell.classList.contains('xenh-blocked-tweet-cell')) {
        cell.classList.remove('xenh-blocked-tweet-cell');
        cell.removeAttribute('data-xenh-blocked-uid');
      }
    }

    // Auto-block promoted ads ONLY if user explicitly enabled setting AND is not following the author
    if (cfg.autoBlockUnfollowedAds && info.isPromoted && info.following === false) {
      enqueueAutoBlockAd(info, article);
    }

    const isSelf =
      Boolean(ctx.self && ctx.self.uid && info.userId === ctx.self.uid) ||
      Boolean(
        ctx.self &&
          ctx.self.handle &&
          info.screenName &&
          info.screenName.toLowerCase() === ctx.self.handle
      );
    const hadMedia =
      domHasMedia ||
      Boolean(group && findDirectChildByAttr(group, 'data-xenh-dl-wrap', '1'));
    articleMemoMap.set(article, {
      passSig: ctx.passSig,
      domStamp: readQuickArticleDomStamp(article),
      imgTarget,
      hadMedia,
      isSelf,
    });
  }

  function buildArticlePassContext(options) {
    const self = { uid: getLoggedInUserId(), handle: getLoggedInHandle() };
    const isDetailPage = STATUS_PATH_RE.test(location.pathname);
    const sensitiveActive =
      Boolean(state.config.autoShowSensitiveContent) && isSensitiveAutoShowRoute();
    const cfg = state.config;
    const passSig = [
      self.uid,
      location.pathname,
      state.downloadedMediaEpoch,
      state.blockedUserIds.size,
      state.unblockedInSession.size,
      cfg.enableCopyBtn ? 1 : 0,
      cfg.enableMediaDownloadBtn ? 1 : 0,
      cfg.forceMaxMediaQuality ? 1 : 0,
      cfg.enableQuickBlockBtn ? 1 : 0,
      cfg.hideBlockedTweetsInDom ? 1 : 0,
      cfg.autoBlockUnfollowedAds ? 1 : 0,
      sensitiveActive ? 1 : 0,
    ].join('|');
    return {
      self,
      isDetailPage,
      sensitiveActive,
      safetyNet: Boolean(options && options.safetyNet),
      passSig,
    };
  }

  function processArticles(articles, options) {
    const ctx = buildArticlePassContext(options);
    for (const article of articles) {
      try {
        processArticle(article, ctx);
      } catch (err) {
        try {
          console.warn('[X-Enhancer] processArticle failed:', err);
        } catch (_) {}
      }
    }
  }

  // =========================================================================
  // 5.5. Auto Show Sensitive Content (Semantic, Low-Overhead, Xray-Safe)
  // =========================================================================
  let clickedSensitiveButtons = new WeakSet();
  const SENSITIVE_EXCLUDE_PREFIXES = ['/settings', '/notifications', '/compose', '/messages', '/i/'];
  const SENSITIVE_INCLUDE_PREFIXES = ['/i/bookmarks', '/i/communities', '/i/timeline', '/i/lists'];
  const SENSITIVE_EXCLUDE_CONTEXT_RE =
    /已屏蔽|已隐藏|已封鎖|已靜音|屏蔽的账号|隐藏的账号|封鎖的帳戶|靜音的帳戶|you blocked|you muted|muted words|blocked account|ミュート|ブロック|차단|뮤트|验证年龄|年龄验证|驗證年齡|年齡驗證|verify your age|age restriction|年齢確認|연령 확인|bloqueado|silenciado|verificar tu edad/i;
  const SENSITIVE_PROFILE_TEXT_RE =
    /潜在敏感内容|敏感内容|潛在敏感內容|敏感內容|sensitive content|potentially sensitive|センシティブな内容|민감한 콘텐츠|注意：此个人资料|注意：此個人資料|Caution: This profile|contenido sensible|contenido potencialmente delicado/i;
  const SENSITIVE_PROFILE_BTN_RE =
    /^(是，查看个人资料|查看个人资料|继续查看|是，查看個人資料|查看個人資料|繼續查看|Yes, view profile|View profile|はい、プロフィールを表示します|プロフィールを表示|예, 프로필 보기|프로필 보기|Sí, ver perfil|Ver perfil)$/i;
  const SENSITIVE_WARNING_TEXT_RE =
    /潜在敏感内容|敏感内容|内容警告|成人内容|以下媒体包含|此媒体可能包含|此帖子可能包含敏感|潛在敏感內容|敏感內容|內容警告|成人內容|以下媒體包含|此媒體可能包含|此貼文可能包含敏感|sensitive content|content warning|graphic violence|adult content|potentially sensitive|marked as sensitive|the following media includes|may include sensitive|センシティブな内容|不適切な内容|민감한 콘텐츠|contenido sensible|contenido delicado|advertencia de contenido/i;
  const SENSITIVE_SHOW_BTN_RE = /^(查看|显示|查看内容|查看媒体|檢視|顯示|檢視內容|檢視媒體|Show|View|表示|보기|Mostrar|Ver)$/i;
  const SENSITIVE_HIDE_BTN_RE = /^(隐藏|隱藏|Hide|非表示|숨기기|Ocultar)$/i;
  const SENSITIVE_REPLY_TEXT_RE =
    /冒犯性内容|冒犯性|冒犯性內容|可能包含敏感|潜在敏感|潛在敏感|可能是垃圾内容|垃圾内容的回复|垃圾內容的回覆|offensive content|probable spam|additional replies.*offensive|不適切な内容|スパムの可能性|불쾌한 콘텐츠|스팸일 가능성이|contenido ofensivo|probable spam/i;
  const SENSITIVE_REPLY_BTN_RE =
    /^(显示.*(冒犯性|垃圾内容|敏感)|顯示.*(冒犯性|垃圾內容|敏感)|Show (probable spam|additional replies)|不適切な内容.*表示|스팸.*보기|Mostrar.*(ofensivo|spam|respuestas))/i;
  const MEDIA_ROUTE_RE = /^\/[^/]+\/media\/?$/i;

  function isSensitiveAutoShowRoute() {
    const p = (location.pathname || '').toLowerCase();
    for (const prefix of SENSITIVE_INCLUDE_PREFIXES) {
      if (p === prefix || p.startsWith(`${prefix}/`)) return true;
    }
    for (const prefix of SENSITIVE_EXCLUDE_PREFIXES) {
      if (prefix.endsWith('/')) {
        if (p.startsWith(prefix)) return false;
      } else if (p === prefix || p.startsWith(`${prefix}/`)) {
        return false;
      }
    }
    return true;
  }

  function normalizeBtnText(el) {
    return String((el && el.textContent) || '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isExcludedSensitiveBtn(btn) {
    if (!isElementNode(btn) || btn.tagName === 'A') return true;
    if (btn.getAttribute('aria-disabled') === 'true' || btn.disabled) return true;
    if (
      btn.closest(
        '#xenh-panel-backdrop, #xenh-confirm-backdrop, #xenh-profile-likes-feed, #xenh-likes-img-lightbox, #xenh-follow-filter-host, #xenh-follow-subbar-host, [role="group"], [data-testid="User-Name"], [data-testid="tweetText"], [data-testid="cardPoll"]'
      )
    ) {
      return true;
    }
    const testId = btn.getAttribute('data-testid') || '';
    if (
      testId === 'caret' ||
      testId === 'tweet-text-show-more-link' ||
      /-(follow|unfollow|cancel|unblock)$/.test(testId)
    ) {
      return true;
    }
    return false;
  }

  function safeClickSensitiveButton(btn) {
    if (!isElementNode(btn) || clickedSensitiveButtons.has(btn)) return false;
    clickedSensitiveButtons.add(btn);
    try {
      btn.click();
      return true;
    } catch (_) {
      return false;
    }
  }

  function hasBlurInSubtree(root) {
    if (!isElementNode(root)) return false;
    const checkNode = (node) => {
      const inlineFilter = node.style && node.style.filter;
      if (inlineFilter && /blur\(/i.test(inlineFilter)) return true;
      try {
        const cs = window.getComputedStyle(node);
        // Check cs.filter ONLY (not backdropFilter, which matches normal frosted-glass UI pills)
        if (cs && cs.filter && /blur\(/i.test(cs.filter)) return true;
      } catch (_) {}
      return false;
    };
    if (checkNode(root)) return true;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    let checked = 1;
    let cur = walker.nextNode();
    while (cur && checked < 16) {
      const tag = cur.tagName;
      if (tag === 'DIV' || tag === 'IMG' || tag === 'VIDEO') {
        checked++;
        if (checkNode(cur)) return true;
      }
      cur = walker.nextNode();
    }
    return false;
  }

  function hasSensitiveOverlayContext(btn, scopeRoot) {
    if (btn.closest('[data-testid="sensitiveMediaWarning"]')) {
      const warn = btn.closest('[data-testid="sensitiveMediaWarning"]');
      const warnText = normalizeBtnText(warn);
      return !SENSITIVE_EXCLUDE_CONTEXT_RE.test(warnText);
    }

    const inMediaEl = Boolean(
      btn.closest(
        '[data-testid="tweetPhoto"], [data-testid="videoComponent"], [data-testid="videoPlayer"], [data-testid="media"], a[href*="/photo/"], a[href*="/video/"]'
      )
    );

    let cur = btn.parentElement;
    for (let depth = 0; depth < 5 && cur && cur !== scopeRoot; depth++) {
      if (cur.querySelector('[data-testid="tweetText"]')) break;
      const txt = normalizeBtnText(cur);
      if (txt && SENSITIVE_EXCLUDE_CONTEXT_RE.test(txt)) return false;
      if (txt && SENSITIVE_WARNING_TEXT_RE.test(txt)) return true;
      if (inMediaEl && hasBlurInSubtree(cur)) return true;
      cur = cur.parentElement;
    }

    if (scopeRoot && scopeRoot !== document.body && inMediaEl && hasBlurInSubtree(scopeRoot)) {
      const rootTxt = normalizeBtnText(scopeRoot);
      if (!SENSITIVE_EXCLUDE_CONTEXT_RE.test(rootTxt)) return true;
    }
    return false;
  }

  function isRevealedMediaHideButton(btn, scopeRoot) {
    if (isExcludedSensitiveBtn(btn)) return false;
    const text = normalizeBtnText(btn);
    if (!SENSITIVE_HIDE_BTN_RE.test(text)) return false;
    if (
      btn.closest(
        '[data-testid="tweetPhoto"], [data-testid="videoComponent"], [data-testid="videoPlayer"], [data-testid="media"]'
      )
    ) {
      return true;
    }
    let hasAbsolutePos = false;
    try {
      const btnPos = window.getComputedStyle(btn).position;
      const parentPos = btn.parentElement ? window.getComputedStyle(btn.parentElement).position : '';
      hasAbsolutePos = btnPos === 'absolute' || parentPos === 'absolute';
    } catch (_) {}
    if (!hasAbsolutePos) return false;
    let cur = btn.parentElement;
    for (let depth = 0; depth < 4 && cur && cur !== scopeRoot; depth++) {
      if (
        cur.querySelector(
          'video, [data-testid="tweetPhoto"], [data-testid="videoComponent"], [data-testid="videoPlayer"], img[src*="pbs.twimg.com/media/"]'
        )
      ) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  let negativeSensitiveBtnCache = new WeakMap();

  const NEGATIVE_SENSITIVE_TTL_MS = 5000;

  function scanSensitiveButtonsInScope(scopeRoot) {
    if (!isElementNode(scopeRoot)) return;
    const now = Date.now();
    const buttons = scopeRoot.querySelectorAll('button, [role="button"]');
    for (const btn of buttons) {
      if (isExcludedSensitiveBtn(btn)) continue;
      const text = normalizeBtnText(btn);
      const label = text || (btn.getAttribute('aria-label') || '').trim();
      if (!label) continue;

      if (SENSITIVE_SHOW_BTN_RE.test(label)) {
        if (clickedSensitiveButtons.has(btn)) continue;
        const neg = negativeSensitiveBtnCache.get(btn);
        if (neg && neg.key === label && now - neg.ts < NEGATIVE_SENSITIVE_TTL_MS) continue;
        if (hasSensitiveOverlayContext(btn, scopeRoot)) {
          safeClickSensitiveButton(btn);
        } else {
          negativeSensitiveBtnCache.set(btn, { key: label, ts: now });
        }
        continue;
      }

      if (
        !btn.hasAttribute('data-xenh-sensitive-hide-btn') &&
        text &&
        SENSITIVE_HIDE_BTN_RE.test(text)
      ) {
        const negKey = `hide:${text}`;
        const neg = negativeSensitiveBtnCache.get(btn);
        if (neg && neg.key === negKey && now - neg.ts < NEGATIVE_SENSITIVE_TTL_MS) continue;
        if (isRevealedMediaHideButton(btn, scopeRoot)) {
          btn.setAttribute('data-xenh-sensitive-hide-btn', '1');
        } else {
          negativeSensitiveBtnCache.set(btn, { key: negKey, ts: now });
        }
      }
    }
  }

  function processSensitiveContent() {
    if (!state.config.autoShowSensitiveContent) return;
    if (!isSensitiveAutoShowRoute()) return;

    const primary = getPrimaryColumn();

    // 1. Profile caution interstitial ("Caution: This profile may include potentially sensitive content")
    if (primary) {
      const emptyStates = primary.querySelectorAll('[data-testid="emptyState"]');
      for (const box of emptyStates) {
        const boxText = normalizeBtnText(box);
        if (!SENSITIVE_PROFILE_TEXT_RE.test(boxText) || SENSITIVE_EXCLUDE_CONTEXT_RE.test(boxText)) {
          continue;
        }
        const btn =
          box.querySelector('button[data-testid="empty_state_button_text"], [role="button"][data-testid="empty_state_button_text"]') ||
          Array.from(box.querySelectorAll('button, [role="button"]')).find((b) =>
            SENSITIVE_PROFILE_BTN_RE.test(normalizeBtnText(b))
          );
        if (btn && !isExcludedSensitiveBtn(btn) && SENSITIVE_PROFILE_BTN_RE.test(normalizeBtnText(btn))) {
          safeClickSensitiveButton(btn);
        }
      }
    }

    // 2. Direct [data-testid="sensitiveMediaWarning"] anywhere (timeline, status, media modal)
    const warnings = document.querySelectorAll('[data-testid="sensitiveMediaWarning"]');
    for (const warn of warnings) {
      if (warn.closest('#xenh-panel-backdrop')) continue;
      if (SENSITIVE_EXCLUDE_CONTEXT_RE.test(normalizeBtnText(warn))) continue;
      const btns = warn.querySelectorAll('button, [role="button"]');
      for (const btn of btns) {
        if (isExcludedSensitiveBtn(btn)) continue;
        const label = normalizeBtnText(btn) || (btn.getAttribute('aria-label') || '').trim();
        if (SENSITIVE_SHOW_BTN_RE.test(label)) {
          safeClickSensitiveButton(btn);
        }
      }
    }

    // 3. Photo/video modal overlays + hiding lingering corner "Hide" pills.
    //    (Tweet articles are handled incrementally by processArticle -> scanSensitiveButtonsInScope.)
    const modalScopes = Array.from(document.querySelectorAll('[aria-modal="true"]')).filter(
      (m) =>
        !m.closest('#xenh-panel-backdrop, #xenh-confirm-backdrop, #xenh-likes-img-lightbox') &&
        m.id !== 'xenh-panel-modal' &&
        m.id !== 'xenh-confirm-modal' &&
        m.id !== 'xenh-likes-img-lightbox'
    );
    for (const scope of modalScopes) {
      scanSensitiveButtonsInScope(scope);
    }

    // 4. Profile -> Media tab blurred grid tiles (li[role="listitem"])
    if (primary) {
      const gridItems = primary.querySelectorAll('li[role="listitem"]');
      for (const li of gridItems) {
        if (li.querySelector('article[data-testid="tweet"], [data-testid="UserCell"]')) continue;
        const liText = normalizeBtnText(li);
        if (SENSITIVE_EXCLUDE_CONTEXT_RE.test(liText)) continue;
        const btns = li.querySelectorAll('button, [role="button"]');
        for (const btn of btns) {
          if (isExcludedSensitiveBtn(btn)) continue;
          const label = normalizeBtnText(btn) || (btn.getAttribute('aria-label') || '').trim();
          if (!SENSITIVE_SHOW_BTN_RE.test(label)) continue;
          if (
            Boolean(btn.closest('[data-testid="sensitiveMediaWarning"]')) ||
            SENSITIVE_WARNING_TEXT_RE.test(liText) ||
            hasBlurInSubtree(li)
          ) {
            safeClickSensitiveButton(btn);
          }
        }
      }
    }

    // 5. Collapsed sensitive tweet interstitials & sensitive/offensive/spam replies in cellInnerDiv
    if (primary) {
      const isDetailPage = STATUS_PATH_RE.test(location.pathname);
      const cells = primary.querySelectorAll('[data-testid="cellInnerDiv"]');
      for (const cell of cells) {
        if (cell.querySelector('article[data-testid="tweet"], [data-testid="UserCell"]')) continue;
        const cellText = normalizeBtnText(cell);
        if (!cellText || SENSITIVE_EXCLUDE_CONTEXT_RE.test(cellText)) continue;
        const isSensitiveCell = SENSITIVE_WARNING_TEXT_RE.test(cellText);
        const isSensitiveReplyCell = isDetailPage && SENSITIVE_REPLY_TEXT_RE.test(cellText);
        if (!isSensitiveCell && !isSensitiveReplyCell) continue;
        const btns = cell.querySelectorAll('button, [role="button"]');
        for (const btn of btns) {
          if (isExcludedSensitiveBtn(btn)) continue;
          const text = normalizeBtnText(btn);
          if (
            SENSITIVE_SHOW_BTN_RE.test(text) ||
            (isSensitiveReplyCell && SENSITIVE_REPLY_BTN_RE.test(text))
          ) {
            safeClickSensitiveButton(btn);
            break;
          }
        }
      }
    }
  }

  // =========================================================================
  // 6. Follow / Followers List Filter (Zero-Gap Virtual List Collapse)
  // =========================================================================
  const FOLLOW_ROUTE_RE =
    /^\/([^/]+)\/(following|followers|verified_followers|followers_you_follow)\/?$/i;

  function parseFollowRoute() {
    const m = location.pathname.match(FOLLOW_ROUTE_RE);
    if (!m) return null;
    const tabMap = {
      following: 'Following',
      followers: 'Followers',
      verified_followers: 'BlueVerifiedFollowers',
      followers_you_follow: 'FollowersYouKnow',
    };
    const sub = m[2].toLowerCase();
    return {
      handle: m[1].toLowerCase(),
      sub,
      op: tabMap[sub],
      key: `${m[1].toLowerCase()}/${sub}`,
    };
  }

  function isOwnFollowRoute(route) {
    if (!route || !route.handle) return false;
    const myHandle = getLoggedInHandle();
    if (myHandle && route.handle === myHandle) return true;
    const myUid = getLoggedInUserId();
    if (myUid) {
      const rec = state.profileUserByHandle.get(route.handle);
      if (rec && rec.userId && String(rec.userId) === myUid) return true;
    }
    return false;
  }

  function isHideFollowingDisabledForRoute(route) {
    if (!route) return false;
    if (route.sub === 'followers_you_follow') return true;
    if (isOwnFollowRoute(route) && route.sub === 'following') {
      return true;
    }
    return false;
  }

  function isHideFollowingEffective(route) {
    if (!state.config.hideFollowing) return false;
    return !isHideFollowingDisabledForRoute(route);
  }

  function syncFollowFilterRootClass(route) {
    const root = document.documentElement;
    if (!root) return false;
    const r = route === undefined ? parseFollowRoute() : route;
    const active = Boolean(r && isHideFollowingEffective(r));
    root.classList.toggle('xenh-hide-following-active', active);
    return active;
  }

  function getWindowScrollY() {
    if (typeof window.scrollY === 'number') return window.scrollY;
    return (document.documentElement && document.documentElement.scrollTop) || 0;
  }

  function scrollWindowInstant(y) {
    const safeY = Math.max(0, Math.round(y));
    const curX = typeof window.scrollX === 'number' ? window.scrollX : 0;
    try {
      window.scrollTo({ top: safeY, left: curX, behavior: 'instant' });
    } catch (_) {
      try {
        window.scrollTo(curX, safeY);
      } catch (__) {}
    }
  }

  function getUserCellIdentity(userCell, cachedInfo) {
    let uid = (cachedInfo && cachedInfo.uid) || '';
    if (!uid) {
      const btn = userCell.querySelector(
        'button[data-testid$="-follow"], button[data-testid$="-unfollow"], button[data-testid$="-cancel"]'
      );
      if (btn) {
        const tid = btn.getAttribute('data-testid') || '';
        uid = tid.replace(/-(follow|unfollow|cancel)$/, '');
      }
    }
    let handle = '';
    const links = userCell.querySelectorAll('a[href^="/"]');
    for (const a of links) {
      const href = (a.getAttribute('href') || '').split('?')[0].split('#')[0];
      const segs = href.slice(1).split('/').filter(Boolean);
      if (segs.length === 1 && !RESERVED_PROFILE_ROOTS.has(segs[0].toLowerCase())) {
        handle = segs[0].toLowerCase();
        break;
      }
    }
    return { uid: String(uid || ''), handle };
  }

  let cachedFollowOrderMap = { mapRef: null, key: '', orderVer: -1, size: -1, result: null };

  function buildFollowOrderIndexMap(routeIndexKey) {
    const userMap = state.followUsersByRoute.get(routeIndexKey);
    const orderVer = userMap && typeof userMap._orderVer === 'number' ? userMap._orderVer : 0;
    const size = userMap ? userMap.size : 0;
    if (
      cachedFollowOrderMap.result &&
      cachedFollowOrderMap.mapRef === userMap &&
      cachedFollowOrderMap.key === routeIndexKey &&
      cachedFollowOrderMap.orderVer === orderVer &&
      cachedFollowOrderMap.size === size
    ) {
      return cachedFollowOrderMap.result;
    }
    const byUid = new Map();
    const byHandle = new Map();
    let idx = 0;
    if (userMap && size > 0) {
      const entries = Array.from(userMap.values());
      entries.sort((a, b) => ((a && a._order) || 0) - ((b && b._order) || 0));
      for (const rec of entries) {
        if (rec && rec.uid) byUid.set(String(rec.uid), idx);
        if (rec && rec.screenName) byHandle.set(String(rec.screenName).toLowerCase(), idx);
        idx++;
      }
    }
    const result = { byUid, byHandle, total: idx };
    cachedFollowOrderMap = { mapRef: userMap || null, key: routeIndexKey, orderVer, size, result };
    return result;
  }

  function lookupOrderIndex(orderMap, uid, handle) {
    if (!orderMap) return -1;
    if (uid && orderMap.byUid.has(uid)) return orderMap.byUid.get(uid);
    if (handle && orderMap.byHandle.has(handle)) return orderMap.byHandle.get(handle);
    return -1;
  }

  let followRestoreSession = null;

  function cancelFollowScrollRestore() {
    const s = followRestoreSession;
    if (!s) return;
    followRestoreSession = null;
    s.aborted = true;
    if (s.rafId) {
      try {
        cancelAnimationFrame(s.rafId);
      } catch (_) {}
      s.rafId = 0;
    }
    if (s.timerId) {
      clearTimeout(s.timerId);
      s.timerId = 0;
    }
    if (typeof s.cleanupListeners === 'function') {
      try {
        s.cleanupListeners();
      } catch (_) {}
      s.cleanupListeners = null;
    }
  }

  function captureFollowScrollBookmark(route, clickedCell = null) {
    if (!route || followRestoreSession) return null;
    const primary = getPrimaryColumn();
    if (!primary) return null;

    const existing = state.followScrollBookmarks.get(route.key);
    if (
      !clickedCell &&
      existing &&
      existing.fromClick &&
      Date.now() - existing.savedAt < 2500
    ) {
      return existing;
    }

    const stickyBottom = getFollowStickyHeaderBottom(primary);
    const minTop = stickyBottom > 0 ? Math.max(80, stickyBottom) : 120;
    const viewH = window.innerHeight || 800;

    const routeIndexKey = getFollowRouteIndexKey(route.handle, route.op);
    const orderMap = buildFollowOrderIndexMap(routeIndexKey);
    const cellInners = primary.querySelectorAll('[data-testid="cellInnerDiv"]');
    const visibleItems = [];
    let clickedAnchor = null;

    for (const inner of cellInners) {
      if (inner.classList.contains('xenh-collapsed-cell')) continue;
      const userCell = inner.querySelector('[data-testid="UserCell"]');
      if (!userCell) continue;
      const isClickedTarget = Boolean(
        clickedCell && (userCell === clickedCell || inner.contains(clickedCell))
      );
      const rect =
        typeof userCell.getBoundingClientRect === 'function'
          ? userCell.getBoundingClientRect()
          : null;
      if (!rect || rect.height <= 8) continue;
      if (!isClickedTarget && (rect.bottom <= minTop - 20 || rect.top >= viewH + 40)) continue;

      const id = getUserCellIdentity(userCell);
      if (!id.uid && !id.handle) continue;
      const entry = {
        uid: id.uid,
        handle: id.handle,
        top: Math.round(rect.top),
        orderIndex: lookupOrderIndex(orderMap, id.uid, id.handle),
      };
      if (isClickedTarget) {
        clickedAnchor = entry;
      } else {
        visibleItems.push(entry);
      }
    }

    const anchors = [];
    if (clickedAnchor) {
      anchors.push(clickedAnchor);
      visibleItems.sort(
        (a, b) => Math.abs(a.top - clickedAnchor.top) - Math.abs(b.top - clickedAnchor.top)
      );
      for (const item of visibleItems) {
        if (anchors.length >= 10) break;
        anchors.push(item);
      }
    } else {
      visibleItems.sort((a, b) => {
        const aIn = a.top >= minTop - 16 ? 0 : 1;
        const bIn = b.top >= minTop - 16 ? 0 : 1;
        if (aIn !== bIn) return aIn - bIn;
        return a.top - b.top;
      });
      for (const item of visibleItems) {
        if (anchors.length >= 10) break;
        anchors.push(item);
      }
    }

    if (anchors.length === 0) return existing || null;

    const bm = {
      routeKey: route.key,
      routeIndexKey,
      scrollY: getWindowScrollY(),
      anchors,
      totalIndexed: orderMap.total,
      hideFollowingWasEffective: isHideFollowingEffective(route),
      fromClick: Boolean(clickedCell),
      savedAt: Date.now(),
      leftAt: 0,
      pendingRestore: false,
    };
    state.followScrollBookmarks.set(route.key, bm);
    if (clickedAnchor) {
      state.lastFollowVisitedUser = {
        routeKey: route.key,
        uid: clickedAnchor.uid,
        handle: clickedAnchor.handle,
        at: Date.now(),
      };
    }
    return bm;
  }

  function startFollowScrollRestore(route, bm) {
    if (!route || !bm || !Array.isArray(bm.anchors) || bm.anchors.length === 0) return;
    cancelFollowScrollRestore();

    const session = {
      routeKey: route.key,
      routeIndexKey: bm.routeIndexKey || getFollowRouteIndexKey(route.handle, route.op),
      bm,
      startedAt: Date.now(),
      cellsMountedAt: 0,
      deadlineAt: Date.now() + 8000,
      lastFilterSyncAt: 0,
      seekSteps: 0,
      maxSeekSteps: 14,
      lastSeekAt: 0,
      stuckCount: 0,
      inRangeMisses: 0,
      lastScrollY: -1,
      alignedSince: 0,
      settleMs: 500,
      rafId: 0,
      timerId: 0,
      aborted: false,
      cleanupListeners: null,
    };
    followRestoreSession = session;

    const onUserInterrupt = () => cancelFollowScrollRestore();
    const onKeyInterrupt = (e) => {
      if (
        e &&
        (e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'PageUp' ||
          e.key === 'PageDown' ||
          e.key === ' ' ||
          e.key === 'Home' ||
          e.key === 'End')
      ) {
        cancelFollowScrollRestore();
      }
    };
    try {
      window.addEventListener('wheel', onUserInterrupt, { capture: true, passive: true });
      window.addEventListener('touchstart', onUserInterrupt, { capture: true, passive: true });
      window.addEventListener('pointerdown', onUserInterrupt, { capture: true, passive: true });
      window.addEventListener('keydown', onKeyInterrupt, { capture: true, passive: true });
      session.cleanupListeners = () => {
        window.removeEventListener('wheel', onUserInterrupt, true);
        window.removeEventListener('touchstart', onUserInterrupt, true);
        window.removeEventListener('pointerdown', onUserInterrupt, true);
        window.removeEventListener('keydown', onKeyInterrupt, true);
      };
    } catch (_) {}

    const scheduleNext = (delayMs) => {
      if (session.aborted || followRestoreSession !== session) return;
      if (delayMs > 0) {
        session.timerId = setTimeout(() => {
          session.timerId = 0;
          tick();
        }, delayMs);
      } else if (typeof requestAnimationFrame === 'function') {
        session.rafId = requestAnimationFrame(() => {
          session.rafId = 0;
          tick();
        });
      } else {
        session.timerId = setTimeout(() => {
          session.timerId = 0;
          tick();
        }, 16);
      }
    };

    const tick = () => {
      if (session.aborted || followRestoreSession !== session) return;
      const now = Date.now();
      if (now > session.deadlineAt) {
        cancelFollowScrollRestore();
        return;
      }
      const liveRoute = parseFollowRoute();
      if (!liveRoute || liveRoute.key !== session.routeKey) {
        cancelFollowScrollRestore();
        return;
      }

      syncFollowFilterRootClass(liveRoute);
      if (now - session.lastFilterSyncAt >= 120) {
        session.lastFilterSyncAt = now;
        applyFollowListFilter();
      }

      const primary = getPrimaryColumn();
      if (!primary) {
        scheduleNext(40);
        return;
      }

      const cellInners = primary.querySelectorAll('[data-testid="cellInnerDiv"]');
      const mountedCells = [];
      for (const inner of cellInners) {
        const userCell = inner.querySelector('[data-testid="UserCell"]');
        if (!userCell) continue;
        const id = getUserCellIdentity(userCell);
        if (!id.uid && !id.handle) continue;
        const collapsed = inner.classList.contains('xenh-collapsed-cell');
        mountedCells.push({ inner, userCell, uid: id.uid, handle: id.handle, collapsed });
      }

      if (mountedCells.length === 0) {
        scheduleNext(40);
        return;
      }
      if (!session.cellsMountedAt) {
        session.cellsMountedAt = now;
        session.deadlineAt = Math.min(session.deadlineAt, now + 2600);
      }

      // 1. Try to locate our highest-priority visible anchor in the mounted DOM
      let matchedAnchor = null;
      let matchedCell = null;
      for (const anchor of bm.anchors) {
        for (const mc of mountedCells) {
          if (mc.collapsed) continue;
          const uidMatch = Boolean(anchor.uid && mc.uid && anchor.uid === mc.uid);
          const handleMatch = Boolean(anchor.handle && mc.handle && anchor.handle === mc.handle);
          if (uidMatch || handleMatch) {
            const rect =
              typeof mc.userCell.getBoundingClientRect === 'function'
                ? mc.userCell.getBoundingClientRect()
                : null;
            if (rect && rect.height > 8) {
              matchedAnchor = anchor;
              matchedCell = mc;
              break;
            }
          }
        }
        if (matchedCell) break;
      }

      if (matchedCell && matchedAnchor) {
        const rect = matchedCell.userCell.getBoundingClientRect();
        const delta = rect.top - matchedAnchor.top;
        const curY = getWindowScrollY();
        const viewH = window.innerHeight || 800;
        const scrollH = (document.documentElement && document.documentElement.scrollHeight) || viewH;
        const maxScrollY = Math.max(0, scrollH - viewH);
        const targetY = Math.min(Math.max(0, curY + delta), maxScrollY);
        if (Math.abs(delta) > 4 && Math.abs(targetY - curY) >= 1) {
          scrollWindowInstant(targetY);
          session.alignedSince = 0;
          scheduleNext(0);
        } else {
          if (!session.alignedSince) {
            session.alignedSince = now;
          } else if (now - session.alignedSince >= session.settleMs) {
            cancelFollowScrollRestore();
            return;
          }
          scheduleNext(50);
        }
        return;
      }

      // 2. Anchor not currently mounted: seek using known orderIndex in the virtual list
      session.alignedSince = 0;
      if (now - session.lastSeekAt < 60) {
        scheduleNext(Math.max(16, 60 - (now - session.lastSeekAt)));
        return;
      }
      if (session.seekSteps >= session.maxSeekSteps) {
        cancelFollowScrollRestore();
        return;
      }

      const orderMap = buildFollowOrderIndexMap(session.routeIndexKey);
      let targetOrderIndex = -1;
      for (const anchor of bm.anchors) {
        const liveIdx = lookupOrderIndex(orderMap, anchor.uid, anchor.handle);
        if (liveIdx >= 0) {
          targetOrderIndex = liveIdx;
          break;
        }
        if (typeof anchor.orderIndex === 'number' && anchor.orderIndex >= 0) {
          targetOrderIndex = anchor.orderIndex;
          break;
        }
      }

      const mountedIndices = [];
      for (const mc of mountedCells) {
        const idx = lookupOrderIndex(orderMap, mc.uid, mc.handle);
        if (idx >= 0) mountedIndices.push(idx);
      }

      const curY = getWindowScrollY();
      const viewH = window.innerHeight || 800;
      const scrollH = (document.documentElement && document.documentElement.scrollHeight) || viewH;
      const maxScrollY = Math.max(0, scrollH - viewH);
      let nextY = curY;

      if (targetOrderIndex >= 0 && mountedIndices.length > 0) {
        mountedIndices.sort((a, b) => a - b);
        const mountedMin = mountedIndices[0];
        const mountedMax = mountedIndices[mountedIndices.length - 1];
        const mountedMid = mountedIndices[Math.floor(mountedIndices.length / 2)];

        if (targetOrderIndex >= mountedMin && targetOrderIndex <= mountedMax) {
          // Already in the right index window, but recorded anchors are collapsed/removed
          session.inRangeMisses++;
          if (session.inRangeMisses >= 3) {
            cancelFollowScrollRestore();
            return;
          }
          scheduleNext(70);
          return;
        }

        const itemDiff = targetOrderIndex - mountedMid;
        const totalItems = Math.max(orderMap.total, bm.totalIndexed || 0, mountedMax + 1, 1);
        const rawPxPerItem = scrollH / totalItems;
        const pxPerItem = Math.min(Math.max(rawPxPerItem, 20), 120);
        let stepPx = itemDiff * pxPerItem;
        const minStep = Math.min(Math.max(viewH * 0.5, 240), Math.abs(itemDiff) * 60);
        if (Math.abs(stepPx) < minStep) {
          stepPx = Math.sign(itemDiff) * minStep;
        }
        nextY = Math.min(Math.max(0, curY + stepPx), maxScrollY);
      } else if (Math.abs(curY - bm.scrollY) > 16) {
        nextY = Math.min(Math.max(0, bm.scrollY), maxScrollY);
      } else {
        cancelFollowScrollRestore();
        return;
      }

      if (Math.abs(nextY - curY) < 4 && Math.abs(curY - session.lastScrollY) < 4) {
        session.stuckCount++;
        if (session.stuckCount >= 3) {
          cancelFollowScrollRestore();
          return;
        }
      } else {
        session.stuckCount = 0;
      }

      session.lastScrollY = curY;
      session.seekSteps++;
      session.lastSeekAt = now;
      scrollWindowInstant(nextY);
      scheduleNext(70);
    };

    scheduleNext(0);
  }

  function handleFollowRouteTransition(route) {
    const prevKey = state.activeFollowRouteKey || '';
    const nextKey = route ? route.key : '';
    syncFollowFilterRootClass(route);
    if (prevKey === nextKey) return;

    if (prevKey) {
      cancelFollowScrollRestore();
      if (!nextKey) {
        // Navigated away from follow list to a non-follow page (e.g. a user profile)
        const bm = state.followScrollBookmarks.get(prevKey);
        if (bm && bm.anchors.length > 0 && (bm.fromClick || bm.scrollY > 40)) {
          bm.leftAt = Date.now();
          bm.pendingRestore = true;
        }
      }
    }

    state.activeFollowRouteKey = nextKey;

    if (nextKey) {
      const bm = state.followScrollBookmarks.get(nextKey);
      if (bm && bm.pendingRestore && Date.now() - bm.leftAt < 10 * 60_000) {
        bm.pendingRestore = false;
        if (bm.hideFollowingWasEffective || isHideFollowingEffective(route)) {
          startFollowScrollRestore(route, bm);
        }
      }
    }
  }

  function classifyUserCell(cell) {
    const actBtn = cell.querySelector(
      'button[data-testid$="-follow"], button[data-testid$="-unfollow"], button[data-testid$="-cancel"]'
    );
    if (actBtn) {
      const tid = actBtn.getAttribute('data-testid') || '';
      const uid = tid.replace(/-(follow|unfollow|cancel)$/, '');
      const override = uid ? state.followStatusOverrides.get(uid) : null;
      if (override) {
        if (override.pending) return { status: 'pending', uid };
        return { status: override.following ? 'following' : 'not_following', uid };
      }
      if (tid.endsWith('-follow')) return { status: 'not_following', uid };
      if (tid.endsWith('-unfollow')) return { status: 'following', uid };
      if (tid.endsWith('-cancel')) return { status: 'pending', uid };
    }
    const myHandle = getLoggedInHandle();
    if (myHandle) {
      const firstLink = cell.querySelector('a[href^="/"]');
      const rawHref = firstLink ? (firstLink.getAttribute('href') || '').split('?')[0].split('#')[0] : '';
      const rowHandle = rawHref ? rawHref.slice(1).split('/')[0].toLowerCase() : '';
      if (rowHandle && rowHandle === myHandle) {
        return { status: 'self', uid: '' };
      }
    }
    return { status: 'other', uid: '' };
  }

  async function callFollowApi(action, userId, targetMeta = null) {
    const ownerUid = getLoggedInUserId();
    const ownerHandle = getLoggedInHandle();
    const endpoint =
      action === 'destroy'
        ? `${location.origin}/i/api/1.1/friendships/destroy.json`
        : `${location.origin}/i/api/1.1/friendships/create.json`;
    const r = await xApi(endpoint, {
      method: 'POST',
      contentType: 'application/x-www-form-urlencoded',
      body: `user_id=${encodeURIComponent(String(userId))}`,
      expectedAccountUid: ownerUid,
    });
    if (r.accountMismatch) {
      return { ok: false, status: 0, accountMismatch: true, error: r.error };
    }
    if (!r.ok) {
      const prevStrikes = Number(getAccountCooldown(ownerUid, 'follow')?.strikes) || 0;
      const cls = classifyRateLimitResponse(
        r.status,
        (h) => r.res && r.res.headers && r.res.headers.get(h),
        r.rawErrorText || r.error || '',
        'follow',
        prevStrikes
      );
      if (cls.isHardLock && ownerUid) {
        pauseAllPendingForAccount(ownerUid, cls.errorMsg);
        return { ok: false, status: r.status, isHardLock: true, error: cls.errorMsg };
      }
      if (cls.isRateLimit && ownerUid) {
        const until = setAccountCooldown(ownerUid, 'follow', cls.retryAt, {
          handle: ownerHandle,
          source: cls.source,
          reason: cls.errorMsg,
        });
        let queued = false;
        if (isRetryEnabledForCategory('follow')) {
          queued = Boolean(
            enqueueRateLimitRetry({
              accountUid: ownerUid,
              accountHandle: ownerHandle,
              category: 'follow',
              action,
              targetUserId: String(userId),
              screenName: (targetMeta && targetMeta.screenName) || '',
              name: (targetMeta && targetMeta.name) || '',
              reason: 'search',
              retryAt: until,
              lastError: cls.errorMsg,
              isDailyLimit: cls.isDailyLimit,
            })
          );
        }
        return {
          ok: false,
          status: r.status || 429,
          isRateLimit: true,
          queued,
          retryAt: until,
          error: queued
            ? t('rl_auto_retry_later', { cd: formatCountdownMs(until - Date.now()) })
            : t('rl_err_retry_later', { cd: formatCountdownMs(until - Date.now()) }),
        };
      }
      return { ok: false, status: r.status, error: cls.errorMsg || r.error };
    }
    if (ownerUid) {
      resetAccountCooldownStrikes(ownerUid, 'follow');
      cancelQueuedRetryItem(ownerUid, 'follow', userId);
    }
    return { ok: true, status: r.status, data: r.data };
  }

  function extractUserInfoFromDomCell(userCell, info) {
    let screenName = '';
    const links = userCell.querySelectorAll('a[href^="/"]');
    for (const a of links) {
      const href = (a.getAttribute('href') || '').split('?')[0].split('#')[0];
      const segs = href.slice(1).split('/').filter(Boolean);
      if (segs.length === 1 && !RESERVED_PROFILE_ROOTS.has(segs[0].toLowerCase())) {
        screenName = segs[0];
        break;
      }
    }

    if (!screenName) {
      for (const sp of userCell.querySelectorAll('span')) {
        if (sp.children.length > 0) continue;
        const txt = (sp.textContent || '').trim();
        if (/^@[A-Za-z0-9_]{1,30}$/.test(txt)) {
          screenName = txt.slice(1);
          break;
        }
      }
    }

    const followIndicator = userCell.querySelector('[data-testid="userFollowIndicator"]');
    let followedBy = Boolean(followIndicator);
    if (!followedBy) {
      for (const sp of userCell.querySelectorAll('span')) {
        if (sp.children.length > 0) continue;
        const txt = (sp.textContent || '').trim();
        if (/^(关注了你|跟隨了你|フォローされています|나를 팔로우합니다|Follows you|Te sigue)$/i.test(txt)) {
          followedBy = true;
          break;
        }
      }
    }

    let name = '';
    if (screenName) {
      const targetHref = `/${screenName.toLowerCase()}`;
      for (const a of links) {
        const href = (a.getAttribute('href') || '').split('?')[0].split('#')[0].toLowerCase();
        if (href !== targetHref) continue;
        const txt = (a.textContent || '').replace(/\s+/g, ' ').trim();
        if (!txt || txt.startsWith('@')) continue;
        if (txt.includes(`@${screenName}`) || txt.toLowerCase().includes(`@${screenName.toLowerCase()}`)) {
          for (const sp of a.querySelectorAll('span')) {
            if (sp.children.length > 0) continue;
            const st = (sp.textContent || '').trim();
            if (st && !st.startsWith('@')) {
              name = st;
              break;
            }
          }
          if (name) break;
        } else {
          name = txt;
          break;
        }
      }
    }

    let avatar = '';
    for (const img of userCell.querySelectorAll('img')) {
      const src = img.getAttribute('src') || '';
      if (!src || src.includes('/emoji/')) continue;
      if (src.includes('profile_images') || src.includes('pbs.twimg.com') || !avatar) {
        avatar = src;
        if (src.includes('profile_images')) break;
      }
    }

    let bio = '';
    for (const div of userCell.querySelectorAll('div[dir="auto"]')) {
      if (div.closest && div.closest('a, button, [data-testid="userFollowIndicator"]')) continue;
      const txt = (div.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt) continue;
      if (txt === name || (screenName && txt.toLowerCase() === `@${screenName.toLowerCase()}`)) continue;
      if (/^(关注了你|跟隨了你|フォローされています|나를 팔로우합니다|Follows you|Te sigue)$/i.test(txt)) continue;
      bio = txt;
      break;
    }

    if (!info.uid && !screenName && !name) return null;
    return {
      uid: info.uid || '',
      name: name || screenName,
      screenName,
      avatar,
      bio,
      following: info.status === 'following',
      pending: info.status === 'pending',
      isSelf: info.status === 'self',
      followedBy,
    };
  }

  const domUserCellIndexCache = new WeakMap();

  function indexUserCellFromDom(route, userCell, info) {
    if (!route || !userCell) return;
    const firstLink = userCell.querySelector('a[href^="/"]');
    const firstHref = firstLink ? firstLink.getAttribute('href') || '' : '';
    const sig = `${route.key}|${info.status}|${info.uid}|${firstHref}`;
    if (domUserCellIndexCache.get(userCell) === sig) return;
    const rec = extractUserInfoFromDomCell(userCell, info);
    if (!rec) return;
    domUserCellIndexCache.set(userCell, sig);
    const routeIndexKey = getFollowRouteIndexKey(route.handle, route.op);
    const userMap = getOrCreateFollowUserMap(routeIndexKey);
    upsertFollowUserRecord(userMap, rec, false);
  }

  function parseFollowSearchTokens(rawQuery) {
    return String(rawQuery || '')
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
  }

  function matchesFollowUser(user, tokens) {
    if (!tokens || tokens.length === 0) return true;
    const nameLower =
      typeof user._nameLower === 'string' ? user._nameLower : String(user.name || '').toLowerCase();
    const handleLower =
      typeof user._handleLower === 'string'
        ? user._handleLower
        : String(user.screenName || '').toLowerCase();
    const bioLower =
      typeof user._bioLower === 'string' ? user._bioLower : String(user.bio || '').toLowerCase();
    return tokens.every((tok) => {
      if (tok.startsWith('@')) {
        const stripped = tok.slice(1);
        return Boolean(stripped) && handleLower.includes(stripped);
      }
      return nameLower.includes(tok) || handleLower.includes(tok) || bioLower.includes(tok);
    });
  }

  function appendHighlightedText(parent, text, tokens) {
    const str = String(text || '');
    if (!str) return;
    const cleanTokens = (tokens || [])
      .map((t) => (t.startsWith('@') ? t.slice(1) : t))
      .filter(Boolean);
    if (cleanTokens.length === 0) {
      parent.appendChild(document.createTextNode(str));
      return;
    }

    const lower = str.toLowerCase();
    const ranges = [];
    for (const tok of cleanTokens) {
      let start = 0;
      while (start < lower.length) {
        const idx = lower.indexOf(tok, start);
        if (idx === -1) break;
        ranges.push([idx, idx + tok.length]);
        start = idx + tok.length;
      }
    }
    if (ranges.length === 0) {
      parent.appendChild(document.createTextNode(str));
      return;
    }

    ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const merged = [ranges[0]];
    for (let i = 1; i < ranges.length; i++) {
      const prev = merged[merged.length - 1];
      const cur = ranges[i];
      if (cur[0] <= prev[1]) {
        if (cur[1] > prev[1]) prev[1] = cur[1];
      } else {
        merged.push(cur);
      }
    }

    let cursor = 0;
    for (const [s, e] of merged) {
      if (s > cursor) {
        parent.appendChild(document.createTextNode(str.slice(cursor, s)));
      }
      const mark = document.createElement('mark');
      mark.className = 'xenh-fsearch-hl';
      mark.textContent = str.slice(s, e);
      parent.appendChild(mark);
      cursor = e;
    }
    if (cursor < str.length) {
      parent.appendChild(document.createTextNode(str.slice(cursor)));
    }
  }

  function syncFollowSearchPumpLayout(primary, resultsEl) {
    if (!resultsEl) return;
    if (!state.followSearchPumpKey) {
      resultsEl.classList.remove('xenh-fsearch-pump-pinned');
      resultsEl.style.left = '';
      resultsEl.style.top = '';
      resultsEl.style.width = '';
      return;
    }
    const col = primary || getPrimaryColumn();
    const colRect = col && typeof col.getBoundingClientRect === 'function' ? col.getBoundingClientRect() : null;
    const stickyBottom = getFollowStickyHeaderBottom(col);
    const topPx = stickyBottom > 0 ? Math.max(0, stickyBottom) : 106;
    const leftPx = colRect ? Math.max(0, Math.round(colRect.left)) : 0;
    const widthPx = colRect && colRect.width > 0 ? Math.round(colRect.width) : window.innerWidth || 600;
    resultsEl.classList.add('xenh-fsearch-pump-pinned');
    resultsEl.style.top = `${topPx}px`;
    resultsEl.style.left = `${leftPx}px`;
    resultsEl.style.width = `${widthPx}px`;
  }

  function clearFollowSearchOverlay(primary) {
    state.lastFollowSearchRenderSig = '';
    if (document.documentElement) {
      document.documentElement.classList.remove('xenh-follow-pump-active');
    }
    const existing = document.getElementById('xenh-follow-search-results');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    const root = primary || document;
    root.querySelectorAll('[data-xenh-search-hidden="1"]').forEach((el) => {
      el.removeAttribute('data-xenh-search-hidden');
    });
    root.querySelectorAll('[data-xenh-native-pump="1"]').forEach((el) => {
      el.removeAttribute('data-xenh-native-pump');
    });
  }

  const followApiInFlightUids = new Set();

  function dispatchPumpScrollEvent() {
    try {
      window.dispatchEvent(new Event('scroll'));
    } catch (_) {}
    try {
      if (rawWin && rawWin !== window && typeof rawWin.Event === 'function') {
        rawWin.dispatchEvent(new rawWin.Event('scroll'));
      }
    } catch (_) {}
  }

  function findNativeFollowRetryButton(nativeSection) {
    if (!nativeSection) return null;
    const retryRe = /^(重试|重試|Retry|やり直す|다시 시도|Reintentar)$/i;
    const btns = nativeSection.querySelectorAll('button, [role="button"]');
    for (const btn of btns) {
      if (btn.closest('[data-testid="UserCell"]')) continue;
      const txt = (btn.textContent || '').replace(/\s+/g, ' ').trim();
      if (retryRe.test(txt)) return btn;
    }
    return null;
  }

  async function pumpNativeFollowListPages(
    route,
    routeIndexKey,
    ownerUid,
    waitFollowListCooldown,
    maxPagesBudget
  ) {
    const primary = getPrimaryColumn();
    const nativeSection = primary
      ? primary.querySelector('section[role="region"]') || primary.querySelector('section')
      : null;
    if (!primary || !nativeSection) {
      state.followSearchError = t('follow_err_no_container');
      return 0;
    }

    const savedScrollY = getWindowScrollY();
    state.followSearchPumpKey = routeIndexKey;
    state.followSearchError = '';
    if (document.documentElement) {
      document.documentElement.classList.add('xenh-follow-pump-active');
    }
    nativeSection.removeAttribute('data-xenh-search-hidden');
    nativeSection.setAttribute('data-xenh-native-pump', '1');

    const onPumpResize = () => {
      const resEl = document.getElementById('xenh-follow-search-results');
      if (resEl) syncFollowSearchPumpLayout(getPrimaryColumn(), resEl);
    };
    window.addEventListener('resize', onPumpResize);

    let pumpedPages = 0;
    let stalledCycles = 0;
    let consecutive429WithoutCd = 0;

    try {
      applyFollowListFilter();
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)));

      while (!state.followSearchStopRequested && pumpedPages < maxPagesBudget) {
        if (getLoggedInUserId() !== ownerUid) break;
        const activeRoute = parseFollowRoute();
        if (!activeRoute || activeRoute.key !== route.key) break;
        if (!(state.followSearchQuery || '').trim()) break;

        const activeCdUntil = getAccountCooldownUntil(ownerUid, 'follow_list');
        if (activeCdUntil > Date.now()) {
          if (state.config.enableRateLimitAutoRetry && state.config.autoResumeFollowListAfterCd) {
            const okToContinue = await waitFollowListCooldown(activeCdUntil, t('follow_wait_cd_label'));
            if (!okToContinue) break;
            state.followSearchError = '';
            applyFollowListFilter();
          } else {
            state.followSearchError = t('follow_err_cd', { cd: formatCountdownMs(activeCdUntil - Date.now()) });
            break;
          }
        }

        const meta = state.followRouteMeta.get(routeIndexKey);
        if (!meta || meta.reachedEnd || !meta.hasValidNextCursor) break;

        const userMap = state.followUsersByRoute.get(routeIndexKey);
        const prevPages = meta.pages || 0;
        const prevCursor = meta.bottomCursor || '';
        const prevSize = userMap ? userMap.size : 0;
        const xhrRec = state.followNativeXhrState.get(routeIndexKey);
        const prevXhrSeq = xhrRec ? xhrRec.seq : 0;

        // If X rendered an inline Retry button after a transient failure, click it first
        const retryBtn = findNativeFollowRetryButton(nativeSection);
        if (retryBtn) {
          try {
            retryBtn.click();
          } catch (_) {}
        }

        const viewH = window.innerHeight || 800;
        const docScrollH = Math.max(
          (document.documentElement && document.documentElement.scrollHeight) || 0,
          (document.body && document.body.scrollHeight) || 0
        );
        const targetBottom = Math.max(0, docScrollH - viewH);

        const curY = getWindowScrollY();
        if (stalledCycles > 0 || Math.abs(curY - targetBottom) < 30) {
          const bounceY = Math.max(0, targetBottom - Math.min(420, Math.max(180, Math.round(viewH * 0.45))));
          if (bounceY !== curY) {
            scrollWindowInstant(bounceY);
            dispatchPumpScrollEvent();
            await new Promise((r) => setTimeout(r, 90));
          }
        }
        scrollWindowInstant(targetBottom);
        dispatchPumpScrollEvent();

        const startWait = Date.now();
        let advanced = false;
        let hit429 = false;
        let sawHttp200At = 0;

        while (!state.followSearchStopRequested) {
          if (getLoggedInUserId() !== ownerUid) break;
          const curRoute = parseFollowRoute();
          if (!curRoute || curRoute.key !== route.key) break;
          if (!(state.followSearchQuery || '').trim()) break;

          const curMeta = state.followRouteMeta.get(routeIndexKey);
          const curMap = state.followUsersByRoute.get(routeIndexKey);
          if (
            curMeta &&
            (curMeta.pages > prevPages ||
              curMeta.bottomCursor !== prevCursor ||
              curMeta.reachedEnd ||
              (curMap && curMap.size > prevSize))
          ) {
            advanced = true;
            break;
          }

          const curXhr = state.followNativeXhrState.get(routeIndexKey);
          if (curXhr && curXhr.seq > prevXhrSeq) {
            if (curXhr.lastStatus === 429) {
              hit429 = true;
              break;
            }
            if (curXhr.lastStatus >= 200 && curXhr.lastStatus < 300) {
              if (!sawHttp200At) sawHttp200At = Date.now();
              if (Date.now() - sawHttp200At >= 350) break;
            } else if (curXhr.lastStatus >= 400) {
              break;
            }
          }

          const inFlight = Boolean(
            (curXhr && curXhr.inFlight > 0) || nativeSection.querySelector('[role="progressbar"]')
          );
          const elapsed = Date.now() - startWait;
          const limitMs = inFlight ? 15_000 : 8_000;
          if (elapsed >= limitMs) break;

          await new Promise((r) => setTimeout(r, 120));
        }

        if (hit429) {
          stalledCycles = 0;
          // Give handleNativeXhrLoadEnd's setTimeout(..., 0) time to persist the 429 cooldown
          await new Promise((r) => setTimeout(r, 150));
          const cdAfter = getAccountCooldownUntil(ownerUid, 'follow_list');
          if (cdAfter <= Date.now()) {
            consecutive429WithoutCd++;
            if (consecutive429WithoutCd >= 2) {
              state.followSearchError = t('follow_err_rl_stop');
              break;
            }
            await new Promise((r) => setTimeout(r, 3000));
          } else {
            consecutive429WithoutCd = 0;
          }
          continue;
        }
        consecutive429WithoutCd = 0;

        if (advanced) {
          pumpedPages++;
          stalledCycles = 0;
          state.followSearchError = '';
          applyFollowListFilter();
          const postMeta = state.followRouteMeta.get(routeIndexKey);
          if (!postMeta || postMeta.reachedEnd || !postMeta.hasValidNextCursor) break;
          if (!state.followSearchStopRequested && pumpedPages < maxPagesBudget) {
            await new Promise((r) => setTimeout(r, 550));
          }
        } else {
          stalledCycles++;
          if (stalledCycles >= 3) {
            const postMeta = state.followRouteMeta.get(routeIndexKey);
            if (postMeta && !postMeta.reachedEnd) {
              state.followSearchError = t('follow_err_no_more');
            }
            break;
          }
          await new Promise((r) => setTimeout(r, 450));
        }
      }
    } finally {
      window.removeEventListener('resize', onPumpResize);
      state.followSearchPumpKey = '';
      if (document.documentElement) {
        document.documentElement.classList.remove('xenh-follow-pump-active');
      }
      document.querySelectorAll('[data-xenh-native-pump="1"]').forEach((el) => {
        el.removeAttribute('data-xenh-native-pump');
      });
      const resEl = document.getElementById('xenh-follow-search-results');
      if (resEl) syncFollowSearchPumpLayout(getPrimaryColumn(), resEl);

      const liveRoute = parseFollowRoute();
      if (liveRoute && liveRoute.key === route.key) {
        if ((state.followSearchQuery || '').trim() && nativeSection.isConnected) {
          nativeSection.setAttribute('data-xenh-search-hidden', '1');
        }
        scrollWindowInstant(savedScrollY);
      }
    }

    return pumpedPages;
  }

  async function loadRemainingFollowPagesForRoute(route) {
    if (!route) return;
    const routeIndexKey = getFollowRouteIndexKey(route.handle, route.op);
    if (state.followSearchLoadingKey) {
      if (state.followSearchLoadingKey !== routeIndexKey) {
        state.followSearchStopRequested = true;
        showToast(t('follow_err_stopping_prev'));
      }
      return;
    }

    const ct0 = getCookie('ct0');
    const ownerUid = getLoggedInUserId();
    if (!ct0 || !ownerUid) {
      state.followSearchError = t('err_no_ct0');
      applyFollowListFilter();
      return;
    }

    state.followSearchLoadingKey = routeIndexKey;
    state.followSearchStopRequested = false;
    state.followSearchError = '';
    applyFollowListFilter();

    const MAX_PAGES_PER_RUN = 100;
    let fetchedPages = 0;
    let needNativePump = false;

    const waitFollowListCooldown = async (untilTs, reasonLabel) => {
      while (!state.followSearchStopRequested) {
        if (getLoggedInUserId() !== ownerUid) return false;
        const activeRoute = parseFollowRoute();
        if (!activeRoute || activeRoute.key !== route.key) return false;
        const remainMs = untilTs - Date.now();
        if (remainMs <= 0) return true;
        state.followSearchError = t('follow_cd_resume', {
          reason: reasonLabel,
          cd: formatCountdownMs(remainMs),
        });
        applyFollowListFilter();
        await new Promise((r) => setTimeout(r, Math.min(remainMs, 1000)));
      }
      return false;
    };

    try {
      while (!state.followSearchStopRequested && fetchedPages < MAX_PAGES_PER_RUN) {
        if (getLoggedInUserId() !== ownerUid) break;
        const activeRoute = parseFollowRoute();
        if (!activeRoute || activeRoute.key !== route.key) break;

        // If this account's follow_list bucket is currently in cooldown, respect it first
        const activeCdUntil = getAccountCooldownUntil(ownerUid, 'follow_list');
        if (activeCdUntil > Date.now()) {
          if (state.config.enableRateLimitAutoRetry && state.config.autoResumeFollowListAfterCd) {
            const okToContinue = await waitFollowListCooldown(activeCdUntil, t('follow_wait_cd_label'));
            if (!okToContinue) break;
            state.followSearchError = '';
            applyFollowListFilter();
          } else {
            state.followSearchError = t('follow_err_cd', { cd: formatCountdownMs(activeCdUntil - Date.now()) });
            break;
          }
        }

        const meta = state.followRouteMeta.get(routeIndexKey);
        if (!meta || !meta.hasValidNextCursor || !meta.bottomCursor || !meta.lastUrl) break;

        const prevCursor = meta.bottomCursor;
        let nextUrl = '';
        let nextPathname = '';
        let isNextUrlCrossOrigin = false;
        try {
          const u = new URL(meta.lastUrl, location.origin);
          if (
            u.origin !== location.origin &&
            !(u.protocol === 'https:' && /^(?:[a-z0-9-]+\.)?(?:x|twitter)\.com$/i.test(u.hostname))
          ) {
            state.followSearchError = t('follow_err_parse_vars');
            break;
          }
          const vars = JSON.parse(u.searchParams.get('variables') || '{}');
          vars.cursor = prevCursor;
          u.searchParams.set('variables', JSON.stringify(vars));
          nextUrl = u.toString();
          nextPathname = u.pathname;
          isNextUrlCrossOrigin = u.origin !== location.origin;
        } catch (_) {
          state.followSearchError = t('follow_err_parse_vars');
          break;
        }

        const extraHeaders = {};
        if (
          meta.lastTxId &&
          meta.lastTxPath === nextPathname &&
          Date.now() - (Number(meta.lastTxIdAt) || 0) < 45_000
        ) {
          extraHeaders['x-client-transaction-id'] = meta.lastTxId;
        }

        let r = await xApi(nextUrl, {
          contentType: 'application/json',
          extraHeaders,
          expectedAccountUid: ownerUid,
        });

        // If manual fetch hit a network/CORS rejection (status 0) while online, retry once with
        // minimal clean headers (no cached x-client-transaction-id / x-xp-forwarded-for).
        const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
        if (
          !r.ok &&
          !r.accountMismatch &&
          r.status === 0 &&
          !r.aborted &&
          isOnline
        ) {
          r = await xApi(nextUrl, {
            contentType: 'application/json',
            includeCapturedExtraHeaders: false,
            expectedAccountUid: ownerUid,
          });
        }

        if (r.accountMismatch) break;

        if (!r.ok) {
          const prevStrikes = Number(getAccountCooldown(ownerUid, 'follow_list')?.strikes) || 0;
          const cls = classifyRateLimitResponse(
            r.status,
            (h) => r.res && r.res.headers && r.res.headers.get(h),
            r.rawErrorText || r.error || '',
            'follow_list',
            prevStrikes
          );
          if (cls.isHardLock) {
            pauseAllPendingForAccount(ownerUid, cls.errorMsg);
            state.followSearchError = cls.errorMsg || t('follow_err_hard_lock');
            break;
          }
          if (cls.isRateLimit) {
            const nextUntil = setAccountCooldown(ownerUid, 'follow_list', cls.retryAt, {
              handle: getLoggedInHandle(),
              source: cls.source,
              reason: cls.errorMsg,
            });
            if (state.config.enableRateLimitAutoRetry && state.config.autoResumeFollowListAfterCd) {
              const resumed = await waitFollowListCooldown(nextUntil, t('rl_err_triggered'));
              if (!resumed) break;
              state.followSearchError = '';
              applyFollowListFilter();
              continue; // Retry the exact same cursor after CD expires
            }
            state.followSearchError = t('follow_err_rl_retry', {
              cd: formatCountdownMs(nextUntil - Date.now()),
            });
            break;
          }
          // X enforces dynamic x-client-transaction-id / CORS / edge checks on Following/Followers
          // by returning HTTP 404/403/400 or a CORS-blocked network error (status 0) to manual
          // fetch(). Fall back seamlessly to X's native scroller so X itself signs each request
          // while our XHR interceptor indexes every page.
          if (r.status === 0 && !isOnline) {
            state.followSearchError = t('follow_err_offline');
            break;
          }
          if (r.status === 404 || r.status === 403 || r.status === 400 || r.status === 0) {
            needNativePump = true;
            break;
          }
          state.followSearchError = t('follow_err_http', { status: r.status });
          break;
        }

        resetAccountCooldownStrikes(ownerUid, 'follow_list');

        const data = r.data;
        const indexed = indexFollowTimelineResponse(
          data,
          nextUrl,
          route.op,
          route.handle,
          meta.targetUid || extractUserIdFromUrl(nextUrl),
          true,
          false
        );
        if (!indexed) {
          if (data && Array.isArray(data.errors) && data.errors.length > 0) {
            needNativePump = true;
          }
          break;
        }
        fetchedPages++;
        state.followSearchError = '';
        applyFollowListFilter();

        if (!indexed.hasValidNextCursor || indexed.rawUsers === 0) break;
        if (indexed.bottomCursor === prevCursor) {
          const updatedMeta = state.followRouteMeta.get(routeIndexKey);
          if (updatedMeta) {
            updatedMeta.hasValidNextCursor = false;
            updatedMeta.reachedEnd = true;
          }
          break;
        }

        if (!state.followSearchStopRequested && fetchedPages < MAX_PAGES_PER_RUN) {
          // Gentle pacing: slow down automatically if X reports low remaining quota
          const remHeader = r.res && r.res.headers ? Number(r.res.headers.get('x-rate-limit-remaining')) : NaN;
          const pageDelay = Number.isFinite(remHeader) && remHeader <= 5 ? 1600 : 550;
          await new Promise((r) => setTimeout(r, pageDelay));
        }
      }

      if (needNativePump && !state.followSearchStopRequested && fetchedPages < MAX_PAGES_PER_RUN) {
        await pumpNativeFollowListPages(
          route,
          routeIndexKey,
          ownerUid,
          waitFollowListCooldown,
          MAX_PAGES_PER_RUN - fetchedPages
        );
      }
    } catch (err) {
      try {
        console.warn('[X-Enhancer] loadRemainingFollowPagesForRoute error:', err);
      } catch (_) {}
      state.followSearchError = t('follow_err_net');
    } finally {
      state.followSearchLoadingKey = '';
      state.followSearchPumpKey = '';
      state.followSearchStopRequested = false;
      applyFollowListFilter();
    }
  }

  let followSearchFastCache = { sig: '', result: null };

  function renderFollowSearchResults(primary, route) {
    const rawQuery = state.followSearchQuery || '';
    const trimmedQuery = rawQuery.trim();
    if (!trimmedQuery || !state.config.enableFollowFilterBar) {
      clearFollowSearchOverlay(primary);
      followSearchFastCache = { sig: '', result: null };
      return { active: false, matchedCount: 0, loadedTotal: 0, hiddenByFilterCount: 0 };
    }

    const routeIndexKey = getFollowRouteIndexKey(route.handle, route.op);
    const userMap = state.followUsersByRoute.get(routeIndexKey);
    const effectiveHideFollowing = isHideFollowingEffective(route);
    const isPumping = state.followSearchPumpKey === routeIndexKey;
    const isLoading = state.followSearchLoadingKey === routeIndexKey;
    const meta = state.followRouteMeta.get(routeIndexKey);
    const canLoadMore = Boolean(meta && meta.hasValidNextCursor && meta.bottomCursor && meta.lastUrl);
    const existingResultsEl = document.getElementById('xenh-follow-search-results');

    // Fast-path BEFORE Array.from(userMap.values()) so frequent DOM mutations pay O(1) cost
    const preSig = [
      route.key,
      userMap ? userMap._ver || 0 : -1,
      userMap ? userMap.size : 0,
      trimmedQuery,
      effectiveHideFollowing ? '1' : '0',
      state.newlyFollowedIds.size,
      followApiInFlightUids.size,
      isLoading ? '1' : '0',
      isPumping ? '1' : '0',
      canLoadMore ? '1' : '0',
      meta && meta.reachedEnd ? '1' : '0',
      state.followSearchError,
    ].join('|');
    if (
      existingResultsEl &&
      existingResultsEl.isConnected &&
      state.lastFollowSearchRenderSig &&
      followSearchFastCache.sig === preSig &&
      followSearchFastCache.result
    ) {
      applyFollowThemeVars(existingResultsEl, null);
      return followSearchFastCache.result;
    }

    const allUsers = userMap ? Array.from(userMap.values()) : [];
    const tokens = parseFollowSearchTokens(trimmedQuery);
    const matched = [];
    let hiddenByFilterCount = 0;

    for (const u of allUsers) {
      if (!matchesFollowUser(u, tokens)) continue;
      const isAlreadyFollowedOrSelf = Boolean(u.following || u.pending || u.isSelf);
      if (effectiveHideFollowing && isAlreadyFollowedOrSelf) {
        if (u.uid && state.newlyFollowedIds.has(u.uid)) {
          matched.push(u);
        } else {
          hiddenByFilterCount++;
        }
      } else {
        matched.push(u);
      }
    }

    // Hide native list section non-destructively while search is active (unless native pump needs its layout)
    const nativeSection =
      primary.querySelector('section[role="region"]') || primary.querySelector('section');
    if (nativeSection) {
      if (isPumping) {
        if (nativeSection.hasAttribute('data-xenh-search-hidden')) {
          nativeSection.removeAttribute('data-xenh-search-hidden');
        }
        if (nativeSection.getAttribute('data-xenh-native-pump') !== '1') {
          nativeSection.setAttribute('data-xenh-native-pump', '1');
        }
      } else {
        if (nativeSection.hasAttribute('data-xenh-native-pump')) {
          nativeSection.removeAttribute('data-xenh-native-pump');
        }
        if (nativeSection.getAttribute('data-xenh-search-hidden') !== '1') {
          nativeSection.setAttribute('data-xenh-search-hidden', '1');
        }
      }
    }

    let resultsEl = existingResultsEl;
    if (!resultsEl) {
      resultsEl = document.createElement('div');
      resultsEl.id = 'xenh-follow-search-results';
      // Delegate clicks on profile anchors to X's SPA router so search results don't full-reload
      resultsEl.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return;
        }
        const target = e.target;
        if (!isElementNode(target)) return;
        const link = target.closest('a[href^="/"]');
        if (!link) return;
        const href = link.getAttribute('href') || '';
        if (!href || href === '#') return;
        e.preventDefault();
        const curRoute = parseFollowRoute();
        const row = link.closest('.xenh-fsearch-row');
        if (curRoute && row) {
          state.lastFollowVisitedUser = {
            routeKey: curRoute.key,
            uid: row.getAttribute('data-xenh-fsearch-uid') || '',
            handle: (row.getAttribute('data-xenh-fsearch-handle') || '').toLowerCase(),
            at: Date.now(),
          };
        }
        navigateProfileMediaSpa(href, null, null, curRoute ? curRoute.handle : '', {
          lockScroll: false,
        });
      });
    }

    // Mount outside stickyHeaderBox (directly before native <section> so results scroll smoothly)
    if (nativeSection && nativeSection.parentNode) {
      if (resultsEl.parentNode !== nativeSection.parentNode || resultsEl.nextSibling !== nativeSection) {
        nativeSection.parentNode.insertBefore(resultsEl, nativeSection);
      }
    } else {
      const { stickyHeaderBox: stickyBox } = getFollowStickyHeaderInfo(primary);
      if (stickyBox && stickyBox.parentNode) {
        if (resultsEl.parentNode !== stickyBox.parentNode || resultsEl.previousSibling !== stickyBox) {
          stickyBox.parentNode.insertBefore(resultsEl, stickyBox.nextSibling);
        }
      } else if (resultsEl.parentNode !== primary) {
        primary.appendChild(resultsEl);
      }
    }

    const loadedTotal = allUsers.length;
    const MAX_RENDERED_ROWS = 200;

    const matchSig = matched
      .slice(0, MAX_RENDERED_ROWS)
      .map(
        (u) =>
          `${u.uid || u.screenName}:${u.following ? 1 : 0}:${u.pending ? 1 : 0}:${
            u.uid && followApiInFlightUids.has(u.uid) ? 1 : 0
          }`
      )
      .join(',');
    const renderSig = [
      route.key,
      userMap ? userMap._ver || 0 : -1,
      trimmedQuery,
      effectiveHideFollowing ? '1' : '0',
      loadedTotal,
      matched.length,
      hiddenByFilterCount,
      isLoading ? '1' : '0',
      isPumping ? '1' : '0',
      canLoadMore ? '1' : '0',
      meta && meta.reachedEnd ? '1' : '0',
      state.followSearchError,
      matchSig,
    ].join('|');

    const resSummary = { active: true, matchedCount: matched.length, loadedTotal, hiddenByFilterCount };
    followSearchFastCache = { sig: preSig, result: resSummary };

    if (state.lastFollowSearchRenderSig === renderSig) {
      return resSummary;
    }
    state.lastFollowSearchRenderSig = renderSig;
    syncFollowSearchPumpLayout(primary, resultsEl);
    applyFollowThemeVars(resultsEl, null);

    const frag = document.createDocumentFragment();

    // Summary & Load-More Action Header
    const summaryBar = document.createElement('div');
    summaryBar.className = 'xenh-fsearch-bar';

    const infoSpan = document.createElement('span');
    let infoText = '';
    if (isLoading) {
      infoText = isPumping
        ? t('follow_loading_native', { loaded: loadedTotal, matched: matched.length })
        : t('follow_loading_api', { loaded: loadedTotal, matched: matched.length });
    } else if (meta && meta.reachedEnd) {
      infoText = t('follow_matched_all', { loaded: loadedTotal, matched: matched.length });
    } else {
      infoText = t('follow_matched_loaded', { loaded: loadedTotal, matched: matched.length });
    }
    if (hiddenByFilterCount > 0) {
      infoText += t('follow_hidden_extra', { n: hiddenByFilterCount });
    }
    if (state.followSearchError) {
      infoText += ` · ${state.followSearchError}`;
    }
    infoSpan.textContent = infoText;
    summaryBar.appendChild(infoSpan);

    const actions = document.createElement('div');
    actions.className = 'xenh-fsearch-bar-actions';

    if (isLoading) {
      const stopBtn = document.createElement('button');
      stopBtn.type = 'button';
      stopBtn.className = 'xenh-pill-btn';
      stopBtn.setAttribute('data-xenh-fsearch-stop', '1');
      stopBtn.textContent = t('follow_stop_load');
      stopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        state.followSearchStopRequested = true;
      });
      actions.appendChild(stopBtn);
    } else if (canLoadMore) {
      const loadAllBtn = document.createElement('button');
      loadAllBtn.type = 'button';
      loadAllBtn.className = 'xenh-pill-btn';
      loadAllBtn.setAttribute('data-xenh-fsearch-load-all', '1');
      loadAllBtn.setAttribute('data-xenh-tip', t('follow_load_all_tip'));
      loadAllBtn.textContent = t('follow_load_all');
      loadAllBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        loadRemainingFollowPagesForRoute(route);
      });
      actions.appendChild(loadAllBtn);
    }

    if (actions.children.length > 0) {
      summaryBar.appendChild(actions);
    }
    frag.appendChild(summaryBar);

    if (matched.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'xenh-fsearch-empty';
      if (loadedTotal === 0) {
        empty.textContent = t('follow_empty_nodata');
      } else if (hiddenByFilterCount > 0) {
        empty.textContent = t('follow_empty_hidden', { n: hiddenByFilterCount });
      } else if (canLoadMore && !isLoading) {
        empty.textContent = t('follow_empty_more', { loaded: loadedTotal, q: trimmedQuery });
      } else {
        empty.textContent = t('follow_empty_done', { loaded: loadedTotal, q: trimmedQuery });
      }
      frag.appendChild(empty);
    } else {
      const toRender = matched.slice(0, MAX_RENDERED_ROWS);
      for (const u of toRender) {
        const row = document.createElement('div');
        row.className = 'xenh-fsearch-row';
        if (u.uid) row.setAttribute('data-xenh-fsearch-uid', u.uid);
        if (u.screenName) row.setAttribute('data-xenh-fsearch-handle', u.screenName);

        const safeSn = sanitizeScreenName(u.screenName);
        const profileHref = safeSn ? `/${safeSn}` : u.uid && /^\d+$/.test(u.uid) ? `/i/user/${u.uid}` : '#';

        const avatarLink = document.createElement('a');
        avatarLink.className = 'xenh-fsearch-avatar-link';
        avatarLink.href = profileHref;
        if (u.avatar && /^https:\/\//i.test(u.avatar)) {
          const img = document.createElement('img');
          img.className = 'xenh-fsearch-avatar';
          img.src = u.avatar;
          img.alt = u.name || u.screenName || '';
          img.loading = 'lazy';
          avatarLink.appendChild(img);
        } else {
          avatarLink.textContent = (u.name || u.screenName || '?').slice(0, 1).toUpperCase();
        }
        row.appendChild(avatarLink);

        const main = document.createElement('div');
        main.className = 'xenh-fsearch-main';

        const head = document.createElement('div');
        head.className = 'xenh-fsearch-head';

        const idBox = document.createElement('div');
        idBox.className = 'xenh-fsearch-id';

        const nameLink = document.createElement('a');
        nameLink.className = 'xenh-fsearch-name-link';
        nameLink.href = profileHref;
        appendHighlightedText(nameLink, u.name || u.screenName || `ID:${u.uid}`, tokens);
        idBox.appendChild(nameLink);

        const sub = document.createElement('div');
        sub.className = 'xenh-fsearch-sub';
        if (u.screenName) {
          const handleLink = document.createElement('a');
          handleLink.className = 'xenh-fsearch-handle-link';
          handleLink.href = profileHref;
          handleLink.appendChild(document.createTextNode('@'));
          appendHighlightedText(handleLink, u.screenName, tokens);
          sub.appendChild(handleLink);
        }
        if (u.followedBy) {
          const tag = document.createElement('span');
          tag.className = 'xenh-fsearch-tag';
          tag.textContent = t('follows_you');
          sub.appendChild(tag);
        }
        idBox.appendChild(sub);
        head.appendChild(idBox);

        if (!u.isSelf && u.uid) {
          const actBtn = document.createElement('button');
          actBtn.type = 'button';
          const isFollowingOrPending = Boolean(u.following || u.pending);
          actBtn.className = isFollowingOrPending
            ? 'xenh-fsearch-follow-btn is-following'
            : 'xenh-fsearch-follow-btn';
          actBtn.setAttribute(
            'data-xenh-fsearch-action',
            isFollowingOrPending ? 'unfollow' : 'follow'
          );
          actBtn.textContent = u.pending
            ? t('btn_pending')
            : u.following
              ? t('btn_following')
              : u.followedBy
                ? t('btn_follow_back')
                : t('btn_follow');

          actBtn.disabled = followApiInFlightUids.has(u.uid);

          actBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (followApiInFlightUids.has(u.uid)) return;
            const isUnfollow = Boolean(u.following || u.pending);
            followApiInFlightUids.add(u.uid);
            actBtn.disabled = true;
            let res;
            try {
              res = await callFollowApi(isUnfollow ? 'destroy' : 'create', u.uid, {
                screenName: u.screenName,
                name: u.name,
              });
            } finally {
              followApiInFlightUids.delete(u.uid);
              actBtn.disabled = false;
            }
            if (!res.ok) {
              if (!res.queued) {
                showToast(
                  t('follow_action_fail', {
                    act: isUnfollow ? t('rl_act_unfollow') : t('rl_act_follow'),
                    err: res.error,
                  })
                );
              }
              state.lastFollowSearchRenderSig = '';
              applyFollowListFilter();
              return;
            }
            if (isUnfollow) {
              u.following = false;
              u.pending = false;
              state.followStatusOverrides.set(u.uid, { following: false, pending: false });
              state.newlyFollowedIds.delete(u.uid);
            } else {
              const reqSent =
                res.data && typeof res.data.follow_request_sent === 'boolean'
                  ? res.data.follow_request_sent
                  : Boolean(u.isProtected);
              u.pending = reqSent;
              u.following = !reqSent;
              state.followStatusOverrides.set(u.uid, { following: u.following, pending: u.pending });
              state.newlyFollowedIds.add(u.uid);
            }
            state.lastFollowSearchRenderSig = '';
            applyFollowListFilter();
          });
          head.appendChild(actBtn);
        }

        main.appendChild(head);

        if (u.bio) {
          const bioDiv = document.createElement('div');
          bioDiv.className = 'xenh-fsearch-bio';
          const bioTokens = tokens.filter((tok) => !tok.startsWith('@'));
          if (bioTokens.length > 0) {
            appendHighlightedText(bioDiv, u.bio, bioTokens);
          } else {
            bioDiv.textContent = u.bio;
          }
          main.appendChild(bioDiv);
        }

        row.appendChild(main);
        frag.appendChild(row);
      }

      if (matched.length > MAX_RENDERED_ROWS) {
        const moreNote = document.createElement('div');
        moreNote.className = 'xenh-fsearch-empty';
        moreNote.style.padding = '14px 16px';
        moreNote.textContent = t('follow_more_note', {
          max: MAX_RENDERED_ROWS,
          total: matched.length,
        });
        frag.appendChild(moreNote);
      }
    }

    resultsEl.replaceChildren(frag);
    return { active: true, matchedCount: matched.length, loadedTotal, hiddenByFilterCount };
  }

  let followFilterWasActive = true; // true initially so the first pass cleans up any leftovers

  function applyFollowListFilter() {
    const route = parseFollowRoute();
    handleFollowRouteTransition(route);
    if (!route && !followFilterWasActive) return; // nothing to tear down on non-follow pages
    const primary = getPrimaryColumn();

    if (!route) {
      followFilterWasActive = false;
      removeFollowFilterUI();
      if (state.followSearchQuery) {
        state.followSearchQuery = '';
      }
      state.followSearchHandle = '';
      state.followSearchStopRequested = true;
      state.followSearchError = '';
      clearFollowSearchOverlay(primary);
      if (primary) {
        primary.querySelectorAll('.xenh-collapsed-cell, .xenh-keep-newly-followed').forEach((el) => {
          el.classList.remove('xenh-collapsed-cell', 'xenh-keep-newly-followed');
        });
      }
      return;
    }
    if (!primary) return;
    followFilterWasActive = true;

    if (state.currentFollowRouteKey !== route.key) {
      state.currentFollowRouteKey = route.key;
      state.newlyFollowedIds.clear();
      state.followSearchStopRequested = true;
      state.followSearchError = '';
      state.lastFollowSearchRenderSig = '';
      if (state.followSearchHandle && state.followSearchHandle !== route.handle) {
        state.followSearchQuery = '';
      }
      state.followSearchHandle = route.handle;
    }

    if (state.config.enableFollowFilterBar) {
      ensureFollowFilterBar(primary, route);
    } else {
      removeFollowFilterUI();
      clearFollowSearchOverlay(primary);
    }

    const cellInners = primary.querySelectorAll('[data-testid="cellInnerDiv"]');
    let hiddenCount = 0;
    let visibleCount = 0;
    let keptNewlyFollowed = 0;
    const effectiveHideFollowing = isHideFollowingEffective(route);

    for (const inner of cellInners) {
      const userCell = inner.querySelector('[data-testid="UserCell"]');
      if (!userCell) continue;

      const info = classifyUserCell(userCell);
      indexUserCellFromDom(route, userCell, info);
      const keepNewlyFollowed = Boolean(info.uid && state.newlyFollowedIds.has(info.uid));
      inner.classList.toggle('xenh-keep-newly-followed', keepNewlyFollowed);

      if (!effectiveHideFollowing) {
        if (inner.classList.contains('xenh-collapsed-cell')) {
          inner.classList.remove('xenh-collapsed-cell');
        }
        visibleCount++;
        continue;
      }

      const isAlreadyFollowedOrSelf =
        info.status === 'following' || info.status === 'pending' || info.status === 'self';

      if (isAlreadyFollowedOrSelf) {
        if (keepNewlyFollowed) {
          inner.classList.remove('xenh-collapsed-cell');
          visibleCount++;
          keptNewlyFollowed++;
        } else {
          inner.classList.add('xenh-collapsed-cell');
          hiddenCount++;
        }
      } else {
        inner.classList.remove('xenh-collapsed-cell');
        visibleCount++;
      }
    }

    const searchResult = renderFollowSearchResults(primary, route);
    updateFollowFilterBarUI(route, { hiddenCount, visibleCount, keptNewlyFollowed }, searchResult);
  }

  const FOLLOW_HEADER_INLINE_MIN_WIDTH = 520;

  function getFollowStickyHeaderInfo(primary) {
    const col = primary || getPrimaryColumn();
    if (!col) return { stickyHeaderBox: null, nav: null };
    const tablist = col.querySelector('[role="tablist"]');
    const nav = tablist ? tablist.closest('nav') : null;
    const stickyHeaderBox = nav && nav.parentElement ? nav.parentElement.parentElement : null;
    return { stickyHeaderBox, nav };
  }

  function getFollowStickyHeaderBottom(primary) {
    const { stickyHeaderBox } = getFollowStickyHeaderInfo(primary);
    if (stickyHeaderBox && typeof stickyHeaderBox.getBoundingClientRect === 'function') {
      const rect = stickyHeaderBox.getBoundingClientRect();
      if (rect && rect.bottom > 0) return Math.round(rect.bottom);
    }
    const host = document.getElementById('xenh-follow-filter-host');
    if (host && typeof host.getBoundingClientRect === 'function') {
      const rect = host.getBoundingClientRect();
      if (rect && rect.bottom > 0) return Math.round(rect.bottom);
    }
    return 0;
  }

  function findFollowHeaderTitleRow(stickyHeaderBox, nav) {
    if (!stickyHeaderBox) return null;
    const backBtn = stickyHeaderBox.querySelector('[data-testid="app-bar-back"]');
    if (!backBtn || (nav && nav.contains(backBtn))) return null;

    let heading = null;
    const headingCandidates = stickyHeaderBox.querySelectorAll('h2[role="heading"], [role="heading"]');
    for (const el of headingCandidates) {
      if (nav && nav.contains(el)) continue;
      if (el.closest('#xenh-follow-filter-host, #xenh-follow-subbar-host')) continue;
      heading = el;
      break;
    }
    if (!heading) return null;

    const backAncestors = new Set();
    let cur = backBtn;
    while (cur && cur !== stickyHeaderBox) {
      backAncestors.add(cur);
      cur = cur.parentElement;
    }

    let titleSlot = null;
    let headerRow = null;
    cur = heading;
    while (cur && cur !== stickyHeaderBox) {
      const parent = cur.parentElement;
      if (parent && backAncestors.has(parent)) {
        headerRow = parent;
        titleSlot = cur;
        break;
      }
      cur = parent;
    }

    if (
      !headerRow ||
      !titleSlot ||
      headerRow === stickyHeaderBox ||
      !stickyHeaderBox.contains(headerRow) ||
      (nav && nav.contains(headerRow)) ||
      titleSlot === backBtn ||
      titleSlot.contains(backBtn)
    ) {
      return null;
    }

    let headerRowWidth = 0;
    try {
      const cs = getComputedStyle(headerRow);
      if (cs.flexDirection !== 'row' && cs.flexDirection !== 'row-reverse') {
        const bRect = backBtn.getBoundingClientRect();
        const tRect = titleSlot.getBoundingClientRect();
        if (!(bRect.width > 0 && tRect.width > 0 && Math.abs(bRect.top - tRect.top) < 36)) {
          return null;
        }
      }
      const hRect = headerRow.getBoundingClientRect();
      headerRowWidth = hRect && hRect.width > 0 ? hRect.width : 0;
    } catch (_) {}

    const INTERACTIVE_SEL = 'button, a, [role="button"], input, svg';
    const emptySpacers = [];
    let trailingNative = null;
    let sib = titleSlot.nextElementSibling;
    while (sib) {
      if (sib.id !== 'xenh-follow-filter-host') {
        const hasInteractive = Boolean(
          (typeof sib.matches === 'function' && sib.matches(INTERACTIVE_SEL)) ||
            sib.querySelector(INTERACTIVE_SEL)
        );
        const hasText = Boolean((sib.textContent || '').trim());
        if (!hasInteractive && !hasText) {
          emptySpacers.push(sib);
        } else if (!trailingNative) {
          trailingNative = sib;
        }
      }
      sib = sib.nextElementSibling;
    }

    const minRowWidth = trailingNative ? 500 : 440;
    if (headerRowWidth > 0 && headerRowWidth < minRowWidth) {
      return { tooNarrow: true };
    }

    return { headerRow, titleSlot, emptySpacers, trailingNative, tooNarrow: false };
  }

  function clearFollowHeaderInlineMarkers() {
    document
      .querySelectorAll('[data-xenh-follow-title-slot="1"], [data-xenh-follow-empty-spacer="1"]')
      .forEach((el) => {
        el.removeAttribute('data-xenh-follow-title-slot');
        el.removeAttribute('data-xenh-follow-empty-spacer');
      });
  }

  function removeFollowFilterUI() {
    const oldHost = document.getElementById('xenh-follow-filter-host');
    const oldSubbar = document.getElementById('xenh-follow-subbar-host');
    if (oldHost || oldSubbar) hideHoverTooltip();
    if (oldHost && oldHost.parentNode) {
      oldHost._xenhSelfRemoved = true;
      oldHost.parentNode.removeChild(oldHost);
    }
    if (oldSubbar && oldSubbar.parentNode) {
      oldSubbar._xenhSelfRemoved = true;
      oldSubbar.parentNode.removeChild(oldSubbar);
    }
    clearFollowHeaderInlineMarkers();
  }

  function applyFollowThemeVars(el, nav) {
    if (!el) return;
    const theme = getThemePalette();
    const sig = `${theme.mode}|${theme.bg}|${theme.text}|${theme.border}|${nav ? 1 : 0}`;
    if (el._xenhThemeSig === sig) return;
    let borderColor = theme.border;
    if (nav) {
      borderColor = getComputedStyle(nav).borderBottomColor || theme.border;
    } else {
      const hostEl = document.getElementById('xenh-follow-filter-host');
      borderColor =
        (hostEl && hostEl.style.getPropertyValue('--xenh-border-color')) || theme.border;
    }
    const ctrlBorderColor = theme.mode === 'light' ? 'rgb(207, 217, 222)' : borderColor;
    el.style.setProperty('--xenh-border-color', borderColor);
    el.style.setProperty('--xenh-ctrl-border-color', ctrlBorderColor);
    el.style.setProperty('--xenh-text-color', theme.text);
    el.style.setProperty('--xenh-muted-color', theme.muted);
    el.style.setProperty('--xenh-surface-color', theme.surface);
    el.style.setProperty('--xenh-bg-color', theme.bg);
    el.style.setProperty('--xenh-hover-color', theme.hover);
    el._xenhThemeSig = sig;
  }

  function mountFollowFilterHost(host, primary, stickyHeaderBox, nav) {
    // Fast-path: skip geometry & header queries when already mounted stably for this layoutEpoch
    const isFastStable =
      host._xenhMountEpoch === layoutEpoch &&
      host._xenhStickyBox === stickyHeaderBox &&
      !host._xenhInlineRetryPending &&
      ((host.classList.contains('is-inline') &&
        host.parentNode &&
        host.parentNode !== stickyHeaderBox &&
        stickyHeaderBox.contains(host.parentNode) &&
        host._xenhTitleSlot &&
        host._xenhTitleSlot.isConnected &&
        host._xenhTitleSlot.parentNode === host.parentNode &&
        host._xenhTitleSlot.getAttribute('data-xenh-follow-title-slot') === '1' &&
        host.parentNode.childElementCount === host._xenhHeaderChildCount &&
        (!Array.isArray(host._xenhEmptySpacers) ||
          host._xenhEmptySpacers.every(
            (sp) =>
              sp.isConnected &&
              sp.parentNode === host.parentNode &&
              sp.getAttribute('data-xenh-follow-empty-spacer') === '1'
          ))) ||
        (host.classList.contains('is-fallback') &&
          host.parentNode === stickyHeaderBox &&
          (host.nextElementSibling === null ||
            host.nextElementSibling.id === 'xenh-follow-subbar-host')));
    if (isFastStable) {
      return;
    }

    const colRect = typeof primary.getBoundingClientRect === 'function' ? primary.getBoundingClientRect() : null;
    const primaryWidth = (colRect && colRect.width) || window.innerWidth || 600;
    const inlineInfo =
      primaryWidth >= FOLLOW_HEADER_INLINE_MIN_WIDTH
        ? findFollowHeaderTitleRow(stickyHeaderBox, nav)
        : null;
    const wantInline = Boolean(inlineInfo && !inlineInfo.tooNarrow);

    const searchInput = host.querySelector('#xenh-follow-search-input');
    const wasFocused = Boolean(searchInput && document.activeElement === searchInput);
    const selStart = wasFocused ? searchInput.selectionStart : null;
    const selEnd = wasFocused ? searchInput.selectionEnd : null;

    if (wantInline) {
      const { headerRow, titleSlot, emptySpacers, trailingNative } = inlineInfo;
      const insertBeforeNode = trailingNative || null;
      const spacersMarked = emptySpacers.every(
        (sp) => sp.getAttribute('data-xenh-follow-empty-spacer') === '1'
      );
      const alreadyMounted =
        host.parentNode === headerRow &&
        host.classList.contains('is-inline') &&
        host.classList.contains('has-trailing-native') === Boolean(trailingNative) &&
        host.nextElementSibling === insertBeforeNode &&
        titleSlot.getAttribute('data-xenh-follow-title-slot') === '1' &&
        spacersMarked;

      if (!alreadyMounted) {
        clearFollowHeaderInlineMarkers();
        titleSlot.setAttribute('data-xenh-follow-title-slot', '1');
        for (const sp of emptySpacers) {
          sp.setAttribute('data-xenh-follow-empty-spacer', '1');
        }
        host.classList.add('is-inline');
        host.classList.remove('is-fallback');
        host.classList.toggle('has-trailing-native', Boolean(trailingNative));
        if (insertBeforeNode) {
          headerRow.insertBefore(host, insertBeforeNode);
        } else {
          headerRow.appendChild(host);
        }
      }
      if (searchInput) searchInput.placeholder = t('follow_search_ph_short');
      host._xenhMountEpoch = layoutEpoch;
      host._xenhStickyBox = stickyHeaderBox;
      host._xenhTitleSlot = titleSlot;
      host._xenhEmptySpacers = emptySpacers;
      host._xenhHeaderChildCount = headerRow.childElementCount;
      host._xenhInlineRetryPending = false;
    } else {
      const subbar = document.getElementById('xenh-follow-subbar-host');
      const insertBeforeNode = subbar && subbar.parentNode === stickyHeaderBox ? subbar : null;
      const alreadyMounted =
        host.parentNode === stickyHeaderBox &&
        host.classList.contains('is-fallback') &&
        host.nextElementSibling === insertBeforeNode;

      if (!alreadyMounted) {
        clearFollowHeaderInlineMarkers();
        host.classList.remove('is-inline', 'has-trailing-native');
        host.classList.add('is-fallback');
        if (insertBeforeNode) {
          stickyHeaderBox.insertBefore(host, insertBeforeNode);
        } else {
          stickyHeaderBox.appendChild(host);
        }
      }
      if (searchInput) searchInput.placeholder = t('follow_search_ph');
      host._xenhMountEpoch = layoutEpoch;
      host._xenhStickyBox = stickyHeaderBox;
      host._xenhTitleSlot = null;
      host._xenhEmptySpacers = null;
      host._xenhHeaderChildCount = 0;
      // Only retry inline detection when wide enough and headerRow wasn't rendered yet (not when tooNarrow)
      host._xenhInlineRetryPending = Boolean(
        primaryWidth >= FOLLOW_HEADER_INLINE_MIN_WIDTH && !inlineInfo
      );
    }

    if (wasFocused && searchInput && document.activeElement !== searchInput) {
      try {
        searchInput.focus();
        if (selStart !== null && selEnd !== null) searchInput.setSelectionRange(selStart, selEnd);
      } catch (_) {}
    }
  }

  function ensureFollowFilterBar(primary, route) {
    const { stickyHeaderBox, nav } = getFollowStickyHeaderInfo(primary);
    if (!stickyHeaderBox) return null;

    const existingHost = document.getElementById('xenh-follow-filter-host');
    if (existingHost && primary.contains(existingHost)) {
      applyFollowThemeVars(existingHost, nav);
      mountFollowFilterHost(existingHost, primary, stickyHeaderBox, nav);
      return existingHost;
    }
    if (existingHost && existingHost.parentNode) {
      existingHost._xenhSelfRemoved = true;
      existingHost.parentNode.removeChild(existingHost);
    }

    const host = document.createElement('div');
    host.id = 'xenh-follow-filter-host';
    applyFollowThemeVars(host, nav);

    const bar = document.createElement('div');
    bar.id = 'xenh-follow-filter-bar';

    const hideDisabled = isHideFollowingDisabledForRoute(route);
    const effectiveHideFollowing = !hideDisabled && state.config.hideFollowing;

    // Adaptive Search Box (anchored left, expands smoothly when toggle is hidden)
    const searchWrap = document.createElement('div');
    searchWrap.id = 'xenh-follow-search-wrap';

    const searchIcon = document.createElement('span');
    searchIcon.className = 'xenh-fsearch-icon';
    searchIcon.appendChild(createSvgIcon(ICONS.search, '14px'));

    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.id = 'xenh-follow-search-input';
    searchInput.placeholder = t('follow_search_ph_short');
    searchInput.setAttribute('aria-label', t('follow_search_input_aria'));
    searchInput.setAttribute('autocomplete', 'off');
    searchInput.setAttribute('spellcheck', 'false');
    searchInput.value = state.followSearchQuery || '';

    const clearSearchBtn = document.createElement('button');
    clearSearchBtn.type = 'button';
    clearSearchBtn.id = 'xenh-follow-search-clear';
    clearSearchBtn.setAttribute('aria-label', t('follow_search_clear'));
    clearSearchBtn.setAttribute('data-xenh-tip', t('follow_search_clear'));
    clearSearchBtn.appendChild(createSvgIcon(ICONS.close, '11px'));
    if (searchInput.value) clearSearchBtn.classList.add('is-visible');

    let isComposing = false;
    let searchDebounceTimer = 0;
    const syncSearchFromInput = () => {
      if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = 0;
      }
      if (!searchInput.isConnected || !parseFollowRoute()) return;
      const val = searchInput.value;
      clearSearchBtn.classList.toggle('is-visible', Boolean(val));
      if (state.followSearchQuery !== val) {
        state.followSearchQuery = val;
        if (!val.trim() && state.followSearchLoadingKey) {
          state.followSearchStopRequested = true;
        }
        state.followSearchError = '';
        state.lastFollowSearchRenderSig = '';
        applyFollowListFilter();
      }
    };
    const scheduleSearchFromInput = () => {
      if (!searchInput.value) {
        syncSearchFromInput();
        return;
      }
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        searchDebounceTimer = 0;
        syncSearchFromInput();
      }, 90);
    };

    searchInput.addEventListener('compositionstart', () => {
      isComposing = true;
    });
    searchInput.addEventListener('compositionend', () => {
      isComposing = false;
      syncSearchFromInput();
    });
    searchInput.addEventListener('input', () => {
      clearSearchBtn.classList.toggle('is-visible', Boolean(searchInput.value));
      if (!isComposing) scheduleSearchFromInput();
    });
    searchInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape' && searchInput.value) {
        e.preventDefault();
        searchInput.value = '';
        isComposing = false;
        syncSearchFromInput();
      }
    });

    clearSearchBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      hideHoverTooltip();
      searchInput.value = '';
      isComposing = false;
      syncSearchFromInput();
      searchInput.focus();
    });

    searchWrap.addEventListener('click', (e) => {
      if (e.target === clearSearchBtn || clearSearchBtn.contains(e.target)) return;
      if (document.activeElement !== searchInput) searchInput.focus();
    });

    searchWrap.appendChild(searchIcon);
    searchWrap.appendChild(searchInput);
    searchWrap.appendChild(clearSearchBtn);

    // Right cluster: optional minimal pill chip + compact count badge
    const right = document.createElement('div');
    right.id = 'xenh-follow-filter-right';
    right.className = 'xenh-filter-right';
    if (hideDisabled) right.style.display = 'none';

    const left = document.createElement('div');
    left.id = 'xenh-follow-filter-left';
    left.className = 'xenh-filter-left';
    if (hideDisabled) left.style.display = 'none';

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.id = 'xenh-hide-chip';
    chip.className = effectiveHideFollowing ? 'xenh-filter-chip is-on' : 'xenh-filter-chip';
    chip.setAttribute('role', 'switch');
    chip.setAttribute('aria-checked', String(effectiveHideFollowing));
    chip.setAttribute('aria-label', t('follow_only_unfollowed_aria'));
    chip.setAttribute('data-xenh-tip', t('follow_ignore_followed_tip'));

    const checkIcon = document.createElement('span');
    checkIcon.className = 'xenh-filter-chip-check';
    checkIcon.appendChild(createSvgIcon(ICONS.check, '12px'));

    const titleSpan = document.createElement('span');
    titleSpan.textContent = t('follow_only_unfollowed');

    chip.appendChild(checkIcon);
    chip.appendChild(titleSpan);

    chip.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (isHideFollowingDisabledForRoute(parseFollowRoute())) return;
      updateConfigKey('hideFollowing', !state.config.hideFollowing);
    });

    left.appendChild(chip);

    const unlockedBadge = document.createElement('span');
    unlockedBadge.id = 'xenh-unlocked-badge';
    unlockedBadge.className = 'xenh-badge-unlocked';
    unlockedBadge.style.display = 'none';

    right.appendChild(left);
    right.appendChild(unlockedBadge);

    bar.appendChild(searchWrap);
    bar.appendChild(right);
    host.appendChild(bar);
    mountFollowFilterHost(host, primary, stickyHeaderBox, nav);
    return host;
  }

  function findLatestApiStatForRoute(route) {
    let latest = null;
    for (const stat of state.apiStatsByOp.values()) {
      if (stat.op === route.op && stat.routeHandle === route.handle) {
        latest = stat;
      }
    }
    return latest;
  }

  function updateFollowFilterBarUI(route, counts, searchResult) {
    const host = document.getElementById('xenh-follow-filter-host');
    const bar = document.getElementById('xenh-follow-filter-bar');
    if (!host || !bar) return;

    const isInline = host.classList.contains('is-inline');
    const hideDisabled = isHideFollowingDisabledForRoute(route);
    const effectiveHideFollowing = !hideDisabled && state.config.hideFollowing;

    const filterLeft = document.getElementById('xenh-follow-filter-left');
    if (filterLeft) {
      filterLeft.style.display = hideDisabled ? 'none' : '';
    }

    const chip = document.getElementById('xenh-hide-chip');
    if (chip) {
      chip.className = effectiveHideFollowing ? 'xenh-filter-chip is-on' : 'xenh-filter-chip';
      chip.setAttribute('aria-checked', String(effectiveHideFollowing));
      if (hideDisabled && tooltipAnchor === chip) hideHoverTooltip();
    }

    const searchInput = document.getElementById('xenh-follow-search-input');
    const clearSearchBtn = document.getElementById('xenh-follow-search-clear');
    if (searchInput && document.activeElement !== searchInput) {
      const expected = state.followSearchQuery || '';
      if (searchInput.value !== expected) searchInput.value = expected;
    }
    if (clearSearchBtn && searchInput) {
      clearSearchBtn.classList.toggle('is-visible', Boolean(searchInput.value));
    }

    const isSearching = Boolean(searchResult && searchResult.active);
    const unlockedBadge = document.getElementById('xenh-unlocked-badge');
    const apiStat = findLatestApiStatForRoute(route);
    const showUnlocked = Boolean(apiStat && apiStat.unlocked);
    const showLoaded = Boolean(!showUnlocked && apiStat && apiStat.rawUsers > 0);
    const showBadge = isSearching || showUnlocked || showLoaded;
    if (unlockedBadge) {
      if (isSearching) {
        const matchRatio = `${searchResult.matchedCount}/${searchResult.loadedTotal}`;
        const matchTip = t('follow_match_stat', {
          m: searchResult.matchedCount,
          t: searchResult.loadedTotal,
        });
        unlockedBadge.style.display = '';
        if (showUnlocked) {
          unlockedBadge.classList.remove('is-loaded');
          const endMark = apiStat.reachedEnd ? t('follow_end_mark') : '';
          unlockedBadge.textContent = `✓ ${matchRatio}`;
          unlockedBadge.setAttribute(
            'data-xenh-tip',
            `${matchTip} · ${t('follow_unlocked', { n: apiStat.rawUsers, end: endMark })}`
          );
        } else {
          unlockedBadge.classList.add('is-loaded');
          unlockedBadge.textContent = matchRatio;
          unlockedBadge.setAttribute('data-xenh-tip', matchTip);
        }
      } else if (showUnlocked) {
        unlockedBadge.style.display = '';
        unlockedBadge.classList.remove('is-loaded');
        const endMark = apiStat.reachedEnd ? t('follow_end_mark') : '';
        unlockedBadge.textContent = isInline
          ? `✓ ${apiStat.rawUsers}`
          : t('follow_unlocked_short', { n: apiStat.rawUsers });
        unlockedBadge.setAttribute(
          'data-xenh-tip',
          t('follow_unlocked', { n: apiStat.rawUsers, end: endMark })
        );
      } else if (showLoaded) {
        unlockedBadge.style.display = '';
        unlockedBadge.classList.add('is-loaded');
        unlockedBadge.textContent = isInline
          ? String(apiStat.rawUsers)
          : t('follow_loaded_short', { n: apiStat.rawUsers });
        unlockedBadge.setAttribute('data-xenh-tip', t('follow_loaded_n', { n: apiStat.rawUsers }));
      } else {
        unlockedBadge.style.display = 'none';
        unlockedBadge.classList.remove('is-loaded');
        unlockedBadge.removeAttribute('data-xenh-tip');
        if (tooltipAnchor === unlockedBadge) hideHoverTooltip();
      }
      if (showBadge && tooltipVisible && tooltipAnchor === unlockedBadge) {
        const nextTip = unlockedBadge.getAttribute('data-xenh-tip') || '';
        const tipEl = document.getElementById('xenh-tooltip');
        if (nextTip && (!tipEl || tipEl.textContent !== nextTip)) {
          positionHoverTooltip(unlockedBadge, nextTip);
        }
      }
    }

    const filterRight = document.getElementById('xenh-follow-filter-right');
    if (filterRight) {
      filterRight.style.display = !hideDisabled || showBadge ? '' : 'none';
    }

    const primary = getPrimaryColumn();
    const { stickyHeaderBox, nav } = getFollowStickyHeaderInfo(primary);
    const keptCount = isSearching ? state.newlyFollowedIds.size : counts.keptNewlyFollowed;
    const showNewBanner = Boolean(effectiveHideFollowing && keptCount > 0);
    const allHiddenDone =
      !isSearching &&
      effectiveHideFollowing &&
      counts.hiddenCount > 0 &&
      counts.visibleCount === 0 &&
      (!primary || !primary.querySelector('[role="progressbar"]'));

    let subbarHost = document.getElementById('xenh-follow-subbar-host');
    if ((showNewBanner || allHiddenDone) && stickyHeaderBox) {
      if (!subbarHost) {
        subbarHost = document.createElement('div');
        subbarHost.id = 'xenh-follow-subbar-host';
      }
      applyFollowThemeVars(subbarHost, nav);
      if (subbarHost.parentNode !== stickyHeaderBox) {
        stickyHeaderBox.appendChild(subbarHost);
      }

      let newBanner = document.getElementById('xenh-follow-new-banner');
      if (showNewBanner) {
        if (!newBanner) {
          newBanner = document.createElement('div');
          newBanner.id = 'xenh-follow-new-banner';

          const noteSpan = document.createElement('span');
          noteSpan.id = 'xenh-follow-new-note';

          const clearNewBtn = document.createElement('button');
          clearNewBtn.type = 'button';
          clearNewBtn.id = 'xenh-clear-new-btn';
          clearNewBtn.className = 'xenh-pill-btn';
          clearNewBtn.setAttribute('data-xenh-tip', t('follow_hide_new_tip'));
          clearNewBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            hideHoverTooltip();
            state.newlyFollowedIds.clear();
            state.lastFollowSearchRenderSig = '';
            applyFollowListFilter();
          });

          newBanner.appendChild(noteSpan);
          newBanner.appendChild(clearNewBtn);
          subbarHost.insertBefore(newBanner, subbarHost.firstChild);
        }
        const noteSpan = document.getElementById('xenh-follow-new-note');
        const clearNewBtn = document.getElementById('xenh-clear-new-btn');
        if (noteSpan) noteSpan.textContent = t('follow_kept_new_note', { n: keptCount });
        if (clearNewBtn) clearNewBtn.textContent = t('follow_hide_new_n', { n: keptCount });
      } else if (newBanner && newBanner.parentNode) {
        newBanner.parentNode.removeChild(newBanner);
      }

      let allHiddenBanner = document.getElementById('xenh-all-hidden-banner');
      if (allHiddenDone) {
        if (!allHiddenBanner) {
          allHiddenBanner = document.createElement('div');
          allHiddenBanner.id = 'xenh-all-hidden-banner';
          subbarHost.appendChild(allHiddenBanner);
        }
        allHiddenBanner.textContent = t('follow_all_hidden', { n: counts.hiddenCount });
      } else if (allHiddenBanner && allHiddenBanner.parentNode) {
        allHiddenBanner.parentNode.removeChild(allHiddenBanner);
      }
    } else if (subbarHost && subbarHost.parentNode) {
      subbarHost._xenhSelfRemoved = true;
      subbarHost.parentNode.removeChild(subbarHost);
    }

    // Keep pinned search overlay aligned with final stickyHeaderBox height (after subbar/mode updates)
    if (state.followSearchPumpKey) {
      const resEl = document.getElementById('xenh-follow-search-results');
      if (resEl) syncFollowSearchPumpLayout(primary, resEl);
    }
  }

  let filterBarTimer = null;
  function scheduleFilterBarUpdate() {
    if (filterBarTimer) return;
    filterBarTimer = setTimeout(() => {
      filterBarTimer = null;
      if (document.readyState !== 'loading') {
        applyFollowListFilter();
      }
    }, 120);
  }

  function installFollowClickTracker() {
    document.addEventListener(
      'click',
      (e) => {
        const target = e.target;
        if (!isElementNode(target)) return;

        // Capture target user hints globally whenever user clicks any native Follow / Unfollow button
        const anyFollowBtn = target.closest(
          'button[data-testid$="-follow"], button[data-testid$="-unfollow"], button[data-testid$="-cancel"]'
        );
        if (anyFollowBtn) {
          const tid = anyFollowBtn.getAttribute('data-testid') || '';
          const uid = tid.replace(/-(follow|unfollow|cancel)$/, '');
          if (/^\d+$/.test(uid)) {
            const cell = anyFollowBtn.closest('[data-testid="UserCell"]');
            if (cell) {
              const info = extractUserInfoFromDomCell(cell, { uid });
              if (info && (info.screenName || info.name)) {
                recordRecentUserHint(uid, info.screenName, info.name);
              }
            } else {
              const aria = anyFollowBtn.getAttribute('aria-label') || '';
              const mHandle = aria.match(/@([A-Za-z0-9_]{1,15})/);
              if (mHandle) {
                recordRecentUserHint(uid, mHandle[1], '');
              } else {
                const seg = (location.pathname.split('/')[1] || '').trim();
                if (seg && !RESERVED_PROFILE_ROOTS.has(seg.toLowerCase())) {
                  recordRecentUserHint(uid, seg, '');
                }
              }
            }
            // If user clicked Follow on a profile they just visited from a follow list, keep
            // that user visible as newly-followed when they press Back to the follow list.
            if (
              tid.endsWith('-follow') &&
              !parseFollowRoute() &&
              !anyFollowBtn.closest('[data-testid="sidebarColumn"], article[data-testid="tweet"], [data-testid="UserCell"]') &&
              state.lastFollowVisitedUser &&
              state.lastFollowVisitedUser.routeKey === state.currentFollowRouteKey &&
              Date.now() - state.lastFollowVisitedUser.at < 10 * 60_000
            ) {
              const visited = state.lastFollowVisitedUser;
              const segLower = (location.pathname.split('/')[1] || '').trim().toLowerCase();
              const uidMatches = Boolean(visited.uid && visited.uid === uid);
              const handleMatches = Boolean(
                !visited.uid && visited.handle && segLower && visited.handle === segLower
              );
              if (uidMatches || handleMatches) {
                state.newlyFollowedIds.add(uid);
              }
            }
          }
        }

        // Any explicit forward link click to a follow-list route (even from a profile page)
        // clears pending back-restore so fresh navigations start at the top.
        const anyFollowLink = target.closest('a[href]');
        if (anyFollowLink) {
          const hrefPath = (anyFollowLink.getAttribute('href') || '').split('?')[0].split('#')[0];
          const mFollow = hrefPath.match(FOLLOW_ROUTE_RE);
          if (mFollow) {
            const targetKey = `${mFollow[1].toLowerCase()}/${mFollow[2].toLowerCase()}`;
            const targetBm = state.followScrollBookmarks.get(targetKey);
            if (targetBm) targetBm.pendingRestore = false;
          }
        }

        const route = parseFollowRoute();
        if (!route) return;

        const btn = target.closest(
          '[data-testid="primaryColumn"] [data-testid="UserCell"] button[data-testid]'
        );
        if (!btn) {
          // Clicking a UserCell (avatar/name/bio/row) to navigate to that user's profile:
          // snapshot exact anchor & viewport offset so Back returns to the exact same progress.
          const clickedCell = target.closest('[data-testid="primaryColumn"] [data-testid="UserCell"]');
          if (
            clickedCell &&
            !target.closest('button') &&
            e.button === 0 &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey &&
            !e.altKey
          ) {
            captureFollowScrollBookmark(route, clickedCell);
          }
          return;
        }
        const tid = btn.getAttribute('data-testid') || '';
        const inner = btn.closest('[data-testid="cellInnerDiv"]');
        const routeIndexKey = getFollowRouteIndexKey(route.handle, route.op);
        const userMap = state.followUsersByRoute.get(routeIndexKey);
        if (tid.endsWith('-follow')) {
          const uid = tid.replace(/-follow$/, '');
          state.newlyFollowedIds.add(uid);
          if (inner) inner.classList.add('xenh-keep-newly-followed');
          state.followStatusOverrides.delete(uid);
          if (userMap && userMap.has(uid)) {
            const rec = userMap.get(uid);
            rec.following = !rec.isProtected;
            rec.pending = Boolean(rec.isProtected);
          }
        } else if (tid.endsWith('-unfollow') || tid.endsWith('-cancel')) {
          const uid = tid.replace(/-(unfollow|cancel)$/, '');
          state.newlyFollowedIds.delete(uid);
          if (inner) inner.classList.remove('xenh-keep-newly-followed');
          state.followStatusOverrides.delete(uid);
          if (userMap && userMap.has(uid)) {
            const rec = userMap.get(uid);
            rec.following = false;
            rec.pending = false;
          }
        }
      },
      true
    );

    // Passive throttled scroll bookmark so even non-cell navigations preserve follow progress
    let followScrollSaveTimer = 0;
    window.addEventListener(
      'scroll',
      () => {
        if (followRestoreSession || state.followSearchPumpKey || followScrollSaveTimer) return;
        const route = parseFollowRoute();
        if (!route) return;
        followScrollSaveTimer = setTimeout(() => {
          followScrollSaveTimer = 0;
          if (followRestoreSession || state.followSearchPumpKey) return;
          const liveRoute = parseFollowRoute();
          if (liveRoute) captureFollowScrollBookmark(liveRoute, null);
        }, 180);
      },
      { passive: true }
    );
  }

  // =========================================================================
  // 6.5. Profile Media Tabs Flattening (Videos / Photos / Live, Hide Empty)
  // =========================================================================
  const RESERVED_PROFILE_ROOTS = new Set([
    'home',
    'explore',
    'search',
    'notifications',
    'messages',
    'settings',
    'compose',
    'i',
    'intent',
    'hashtag',
    'login',
    'logout',
    'signup',
    'tos',
    'privacy',
    'about',
    'download',
    'jobs',
    'bookmarks',
    'lists',
    'topics',
    'account',
    'personalization',
    'share',
    'follower_requests',
    'connect_people',
    'notifications_timeline',
    'communities',
    'grok',
    'articles',
    'history',
  ]);

  const PROFILE_ROUTE_RE =
    /^\/([a-zA-Z0-9_]{1,20})(?:\/(all|with_replies|reposts|media|highlights|articles|subs|superfollows|likes|affiliates))?\/?$/i;

  const PROFILE_MEDIA_KINDS = ['videos', 'photos', 'live'];

  const PROFILE_MEDIA_OPS = Object.freeze({
    videos: {
      opName: 'UserVideoTimeline',
      defaultQueryId: 'd62cEnrsDhZnEpr3bBApqg',
      filterParam: 'video',
    },
    photos: {
      opName: 'UserPhotoTimeline',
      defaultQueryId: 'fKwA8egO_qKRcbpdWx5ywA',
      filterParam: 'photo',
    },
    live: {
      opName: 'UserLiveTimeline',
      defaultQueryId: 'HYiLvzCZDY3WoTNBFv5elA',
      filterParam: 'live',
    },
  });

  const DEFAULT_MEDIA_TIMELINE_FEATURES = Object.freeze({
    rweb_video_screen_enabled: false,
    rweb_cashtags_enabled: true,
    profile_label_improvements_pcf_label_in_post_enabled: true,
    responsive_web_profile_redirect_enabled: true,
    rweb_tipjar_consumption_enabled: false,
    verified_phone_label_enabled: false,
    creator_subscriptions_tweet_preview_api_enabled: true,
    responsive_web_graphql_timeline_navigation_enabled: true,
    premium_content_api_read_enabled: false,
    communities_web_enable_tweet_community_results_fetch: true,
    c9s_tweet_anatomy_moderator_badge_enabled: true,
    responsive_web_grok_analyze_button_fetch_trends_enabled: false,
    responsive_web_grok_analyze_post_followups_enabled: false,
    rweb_cashtags_composer_attachment_enabled: true,
    responsive_web_jetfuel_frame: true,
    rweb_sports_post_context_enabled: true,
    x_elections_post_context_enabled: true,
    responsive_web_grok_share_attachment_enabled: true,
    responsive_web_grok_annotations_enabled: true,
    articles_preview_enabled: true,
    responsive_web_edit_tweet_api_enabled: true,
    rweb_conversational_replies_downvote_enabled: false,
    graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
    view_counts_everywhere_api_enabled: true,
    longform_notetweets_consumption_enabled: true,
    responsive_web_twitter_article_tweet_consumption_enabled: true,
    content_disclosure_indicator_enabled: true,
    content_disclosure_ai_generated_indicator_enabled: true,
    responsive_web_grok_show_grok_translated_post: true,
    responsive_web_grok_analysis_button_from_backend: true,
    post_ctas_fetch_enabled: false,
    freedom_of_speech_not_reach_fetch_enabled: true,
    standardized_nudges_misinfo: true,
    tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
    longform_notetweets_rich_text_read_enabled: true,
    longform_notetweets_inline_media_enabled: false,
    responsive_web_nested_quote_preview_enabled: true,
    responsive_web_grok_image_annotation_enabled: true,
    responsive_web_grok_imagine_annotation_enabled: true,
    responsive_web_made_on_x_label_enabled: false,
    responsive_web_grok_community_note_auto_translation_is_enabled: true,
    responsive_web_enhance_cards_enabled: false,
  });

  function parseProfileRoute() {
    const pathname = location.pathname || '';
    const m = pathname.match(PROFILE_ROUTE_RE);
    if (!m) return null;
    const rawHandle = m[1];
    const handle = rawHandle.toLowerCase();
    if (RESERVED_PROFILE_ROOTS.has(handle)) return null;
    const sub = (m[2] || '').toLowerCase();
    let filterParam = '';
    try {
      const search = location.search || '';
      if (search) {
        filterParam = (new URLSearchParams(search).get('filter') || '').toLowerCase();
      }
    } catch (_) {}
    const isMediaSub = sub === 'media';
    const activeMediaKind = !isMediaSub
      ? ''
      : filterParam === 'photo'
        ? 'photos'
        : filterParam === 'live'
          ? 'live'
          : 'videos';
    return {
      rawHandle,
      handle,
      sub,
      isMediaSub,
      filterParam,
      activeMediaKind,
    };
  }

  let lastMediaWebpackRescanAt = 0;

  function scanWebpackForMediaQueryIds(forceRescan = false) {
    try {
      const chunks = rawWin && rawWin.webpackChunk_twitter_responsive_web;
      if (!chunks || typeof chunks.length !== 'number' || chunks.length === 0) return;
      if (forceRescan && Date.now() - lastMediaWebpackRescanAt < 5000) return;
      const startIdx = forceRescan ? 0 : state.webpackMediaScannedCount || 0;
      if (!forceRescan && startIdx >= chunks.length) return;
      state.webpackMediaScanned = true;
      if (forceRescan) lastMediaWebpackRescanAt = Date.now();

      const targetOps = new Set(['UserVideoTimeline', 'UserPhotoTimeline', 'UserLiveTimeline']);
      const matchedOps = new Set();
      if (!forceRescan) {
        for (const op of targetOps) {
          if (state.mediaQueryIds[op]) matchedOps.add(op);
        }
        if (matchedOps.size >= targetOps.size) {
          state.webpackMediaScannedCount = chunks.length;
          return;
        }
      }

      let scannedThrough = startIdx;
      for (let i = startIdx; i < chunks.length && matchedOps.size < targetOps.size; i++) {
        scannedThrough = i + 1;
        const chunk = chunks[i];
        const mods = chunk && chunk[1];
        if (!mods || typeof mods !== 'object') continue;
        const modIds = getPageObjectKeys(mods);
        for (let j = 0; j < modIds.length && matchedOps.size < targetOps.size; j++) {
          try {
            const fn = mods[modIds[j]];
            if (typeof fn !== 'function' || fn.length < 1 || fn.length > 3) continue;
            const src = getPageFunctionSource(fn);
            if (!src || src.length > 25_000 || !src.includes('Timeline') || !src.includes('queryId')) {
              continue;
            }
            const opRe = /operationName\s*:\s*["'](User(?:Video|Photo|Live)Timeline)["']/g;
            let opMatch;
            while ((opMatch = opRe.exec(src)) !== null) {
              const opName = opMatch[1];
              // Inspect a local window around each operationName so multi-op modules don't cross-pair queryIds
              const winStart = Math.max(0, opMatch.index - 220);
              const winEnd = Math.min(src.length, opMatch.index + 2400);
              const snippet = src.slice(winStart, winEnd);
              const qidMatch = snippet.match(/queryId\s*:\s*["']([A-Za-z0-9_-]+)["']/);
              if (qidMatch && qidMatch[1]) {
                state.mediaQueryIds[opName] = qidMatch[1];
                matchedOps.add(opName);
              }
              const fsMatch = snippet.match(/featureSwitches\s*:\s*\[([^\]]*)\]/);
              if (fsMatch && fsMatch[1]) {
                const switches = [];
                const re = /["']([^"']+)["']/g;
                let sm;
                while ((sm = re.exec(fsMatch[1]))) switches.push(sm[1]);
                if (switches.length > 0) {
                  state.mediaQueryMeta[opName] = { featureSwitches: switches };
                }
              }
            }
          } catch (_) {}
        }
      }
      state.webpackMediaScannedCount = Math.max(state.webpackMediaScannedCount || 0, scannedThrough);
    } catch (_) {}
  }

  function readInitialFeatureSwitchBool(flagName) {
    try {
      const fs = rawWin && rawWin.__INITIAL_STATE__ && rawWin.__INITIAL_STATE__.featureSwitch;
      if (!fs) return undefined;
      const userCfg = fs.user && fs.user.config && fs.user.config[flagName];
      if (userCfg && typeof userCfg.value === 'boolean') return userCfg.value;
      const defCfg = fs.defaultConfig && fs.defaultConfig[flagName];
      if (defCfg && typeof defCfg.value === 'boolean') return defCfg.value;
    } catch (_) {}
    return undefined;
  }

  function buildMediaTimelineFeaturesJson(opName) {
    let base = {};
    for (const k of Object.keys(DEFAULT_MEDIA_TIMELINE_FEATURES)) {
      const liveVal = readInitialFeatureSwitchBool(k);
      base[k] = typeof liveVal === 'boolean' ? liveVal : Boolean(DEFAULT_MEDIA_TIMELINE_FEATURES[k]);
    }
    if (state.capturedTimelineFeatures) {
      try {
        const parsed = JSON.parse(state.capturedTimelineFeatures);
        if (parsed && typeof parsed === 'object') Object.assign(base, parsed);
      } catch (_) {}
    }

    const metaSwitches = state.mediaQueryMeta[opName]?.featureSwitches;
    if (Array.isArray(metaSwitches)) {
      for (const k of metaSwitches) {
        if (!(k in base)) {
          const liveVal = readInitialFeatureSwitchBool(k);
          base[k] =
            typeof liveVal === 'boolean'
              ? liveVal
              : Boolean(DEFAULT_MEDIA_TIMELINE_FEATURES[k]);
        }
      }
    }
    return JSON.stringify(base);
  }

  function buildMediaTimelineFieldTogglesJson() {
    if (state.capturedTimelineFieldToggles) {
      return state.capturedTimelineFieldToggles;
    }
    return JSON.stringify({ withArticlePlainText: false });
  }

  function inspectProfileTabContext(tablist, origMediaLink, handle) {
    let userRec = state.profileUserByHandle.get(handle) || null;
    let redesignEnabled;
    let liveEnabled;
    let routerHistory = null;

    const inspectFiberChain = (el) => {
      if (!el) return;
      try {
        let cur = getReactFiber(el);
        for (let i = 0; i < 45 && cur; i++) {
          const p = cur.memoizedProps;
          if (!userRec && p && p.user && p.user.id_str) {
            const u = p.user;
            const sn = String(u.screen_name || '').toLowerCase();
            if (!sn || sn === handle) {
              cacheProfileUserRecord({
                userId: String(u.id_str),
                screenName: String(u.screen_name || ''),
                mediaCount: typeof u.media_count === 'number' ? u.media_count : undefined,
                statusesCount: typeof u.statuses_count === 'number' ? u.statuses_count : undefined,
                protected: typeof u.protected === 'boolean' ? u.protected : undefined,
                following: typeof u.following === 'boolean' ? u.following : undefined,
                blocking: typeof u.blocking === 'boolean' ? u.blocking : undefined,
                blockedBy: typeof u.blocked_by === 'boolean' ? u.blocked_by : undefined,
              });
              userRec = state.profileUserByHandle.get(handle) || state.profileUserById.get(String(u.id_str)) || null;
            }
          }

          const snCtx = cur.stateNode && cur.stateNode.context;
          const fsCandidates = [
            snCtx && snCtx.featureSwitches,
            p && p.featureSwitches,
            p && p.value && p.value.featureSwitches,
          ];
          for (const fs of fsCandidates) {
            if (fs && typeof fs.isTrue === 'function') {
              if (redesignEnabled === undefined) {
                redesignEnabled = Boolean(fs.isTrue('responsive_web_profile_redesign_enabled'));
              }
              if (liveEnabled === undefined) {
                liveEnabled = Boolean(fs.isTrue('responsive_web_profile_media_live_enabled'));
              }
              break;
            }
          }

          if (!routerHistory) {
            if (snCtx && typeof snCtx.push === 'function' && snCtx.location) {
              routerHistory = snCtx;
            } else if (p && p.history && typeof p.history.push === 'function') {
              routerHistory = p.history;
            }
          }
          cur = cur.return;
        }
      } catch (_) {}
    };

    inspectFiberChain(origMediaLink);
    if (!userRec || redesignEnabled === undefined || !routerHistory) {
      inspectFiberChain(tablist);
    }

    if (!userRec) {
      try {
        const usersMap = rawWin?.__INITIAL_STATE__?.entities?.users?.entities;
        if (usersMap && typeof usersMap === 'object') {
          const userKeys = getPageObjectKeys(usersMap);
          for (let uk = 0; uk < userKeys.length; uk++) {
            const u = usersMap[userKeys[uk]];
            if (u && u.id_str && String(u.screen_name || '').toLowerCase() === handle) {
              cacheProfileUserRecord({
                userId: String(u.id_str),
                screenName: String(u.screen_name || ''),
                mediaCount: typeof u.media_count === 'number' ? u.media_count : undefined,
                statusesCount: typeof u.statuses_count === 'number' ? u.statuses_count : undefined,
                protected: typeof u.protected === 'boolean' ? u.protected : undefined,
                following: typeof u.following === 'boolean' ? u.following : undefined,
                blocking: typeof u.blocking === 'boolean' ? u.blocking : undefined,
                blockedBy: typeof u.blocked_by === 'boolean' ? u.blocked_by : undefined,
              });
              userRec = state.profileUserByHandle.get(handle) || null;
              break;
            }
          }
        }
      } catch (_) {}
    }

    // Fallback 4: Own profile via twid cookie
    if (!userRec) {
      const myHandle = getLoggedInHandle();
      const myUid = getLoggedInUserId();
      if (myHandle && myUid && myHandle === handle) {
        cacheProfileUserRecord({ userId: myUid, screenName: handle });
        userRec = state.profileUserByHandle.get(handle) || null;
      }
    }

    // Fallback 5: Profile header follow/unfollow button data-testid="<userId>-follow"
    if (!userRec) {
      const primary =
        (tablist && tablist.closest && tablist.closest('[data-testid="primaryColumn"], main')) ||
        document.querySelector('[data-testid="primaryColumn"]') ||
        document.querySelector('main');
      if (primary) {
        const headerBtns = primary.querySelectorAll(
          '[data-testid="placementTracking"] button[data-testid], [data-testid="placementTracking"] [role="button"][data-testid]'
        );
        for (const btn of headerBtns) {
          if (btn.closest('[data-testid="UserCell"], article[data-testid="tweet"]')) continue;
          const tid = btn.getAttribute('data-testid') || '';
          const m = tid.match(/^(\d+)-(follow|unfollow|cancel|unblock)$/);
          if (m) {
            cacheProfileUserRecord({ userId: m[1], screenName: handle });
            userRec = state.profileUserByHandle.get(handle) || null;
            break;
          }
        }
      }
    }

    if (redesignEnabled === undefined) {
      const initRedesign = readInitialFeatureSwitchBool('responsive_web_profile_redesign_enabled');
      if (typeof initRedesign === 'boolean') redesignEnabled = initRedesign;
    }
    if (liveEnabled === undefined) {
      const initLive = readInitialFeatureSwitchBool('responsive_web_profile_media_live_enabled');
      if (typeof initLive === 'boolean') liveEnabled = initLive;
    }

    // DOM heuristics fallback when featureSwitches are not readable (e.g. xweb or stripped context)
    if (redesignEnabled === undefined && tablist) {
      const nativeTabs = Array.from(
        tablist.querySelectorAll('[role="tab"]:not(.xenh-media-tab-link):not(.xenh-likes-tab-link)')
      );
      const hasRepostsTab = nativeTabs.some((t) => {
        const a = t.tagName === 'A' ? t : t.querySelector('a[href]');
        const href = ((a && a.getAttribute('href')) || '').split('?')[0].toLowerCase();
        return href === `/${handle}/reposts` || href === `/${handle}/reposts/`;
      });
      const hasMenuTab = nativeTabs.some((t) => t.getAttribute('aria-haspopup') === 'menu');
      const hasMediaDropdownSignal =
        Boolean(origMediaLink && origMediaLink.querySelector('svg')) ||
        Boolean(
          origMediaLink &&
            (origMediaLink.getAttribute('aria-haspopup') ||
              origMediaLink.getAttribute('aria-expanded'))
        ) ||
        /(?:^|[?&])filter=(?:photo|video|live)\b/i.test(location.search || '');
      if (hasRepostsTab || hasMenuTab || hasMediaDropdownSignal) {
        redesignEnabled = true;
      }
    }

    return {
      userRec,
      redesignEnabled: redesignEnabled === true,
      liveEnabled: liveEnabled !== false,
      routerHistory,
    };
  }

  async function probeSingleProfileMediaKind(userRec, kind) {
    const spec = PROFILE_MEDIA_OPS[kind];
    if (!spec) return 'unknown';
    const ct0 = getCookie('ct0');
    if (!ct0) return 'unknown';
    const myUid = getLoggedInUserId();
    if (myUid && getAccountCooldownUntil(myUid, 'media_probe') > Date.now()) return 'unknown';
    if (Date.now() < state.mediaProbeRateLimitedUntil) return 'unknown';

    scanWebpackForMediaQueryIds(false);
    const buildProbeUrl = (qid) => {
      let base = `${location.origin}/i/api/graphql`;
      if (state.capturedGqlBase) {
        try {
          const bu = new URL(state.capturedGqlBase, location.origin);
          if (
            bu.origin === location.origin ||
            (bu.protocol === 'https:' && /^(?:[a-z0-9-]+\.)?(?:x|twitter)\.com$/i.test(bu.hostname))
          ) {
            base = state.capturedGqlBase;
          }
        } catch (_) {}
      }
      const isXweb = /^https:\/\/api\.(?:x|twitter)\.com\/graphql$/i.test(base) && Boolean(userRec.screenName);
      if (/^https:\/\/api\.(?:x|twitter)\.com\/graphql$/i.test(base) && !userRec.screenName) {
        base = `${location.origin}/i/api/graphql`;
      }
      const variables = isXweb
        ? {
            screenName: userRec.screenName,
            count: 5,
            includePromotedContent: false,
          }
        : {
            userId: String(userRec.userId),
            count: 5,
            includePromotedContent: false,
            withClientEventToken: false,
            withBirdwatchNotes: false,
            withVoice: true,
          };

      const params = new URLSearchParams();
      params.set('variables', JSON.stringify(variables));
      if (!isXweb) {
        params.set('features', buildMediaTimelineFeaturesJson(spec.opName));
        params.set('fieldToggles', buildMediaTimelineFieldTogglesJson());
      }
      return `${base}/${qid}/${spec.opName}?${params.toString()}`;
    };

    const firstQid = state.mediaQueryIds[spec.opName] || spec.defaultQueryId;
    let r = await xApi(buildProbeUrl(firstQid), {
      contentType: 'application/json',
      timeoutMs: 4000,
      expectedAccountUid: myUid,
    });
    if (!r.ok && (r.status === 404 || r.status === 400)) {
      state.mediaQueryIds[spec.opName] = '';
      scanWebpackForMediaQueryIds(true);
      const nextQid = state.mediaQueryIds[spec.opName];
      if (nextQid && nextQid !== firstQid) {
        r = await xApi(buildProbeUrl(nextQid), {
          contentType: 'application/json',
          timeoutMs: 4000,
          expectedAccountUid: myUid,
        });
      }
    }
    if (r.status === 429) {
      const until = r.rateLimitedUntil || Date.now() + 5 * 60_000;
      if (myUid) {
        setAccountCooldown(myUid, 'media_probe', until, {
          handle: getLoggedInHandle(),
          source: 'header',
          reason: t('media_probe_429'),
        });
      } else {
        state.mediaProbeRateLimitedUntil = until;
      }
      return 'unknown';
    }
    if (!r.ok || !r.data) return 'unknown';
    const timeline = extractTimelineFromGraphqlData(r.data);
    const hasContent = timelineHasRealContent(timeline);
    if (hasContent === true) return 'has';
    if (hasContent === false) return 'empty';
    return 'unknown';
  }

  function ensureProfileMediaProbe(userRec, liveEnabled) {
    if (!userRec || !userRec.userId) return null;
    const uid = String(userRec.userId);
    const lowerHandle = String(userRec.screenName || '').toLowerCase();
    const myUid = getLoggedInUserId();
    const isOwnProfile = Boolean(myUid && uid === myUid);

    if (userRec.blocking || userRec.blockedBy) return null;
    if (userRec.protected && !userRec.following && !isOwnProfile) return null;

    // Migrate any passive handle-keyed entry once userId is known
    const handleCacheKey = lowerHandle ? `handle:${lowerHandle}` : '';
    let entry = state.profileMediaCache.get(uid);
    if (!entry && handleCacheKey && state.profileMediaCache.has(handleCacheKey)) {
      entry = state.profileMediaCache.get(handleCacheKey);
      state.profileMediaCache.delete(handleCacheKey);
      entry.userId = uid;
      state.profileMediaCache.set(uid, entry);
    }

    const ttlMs = entry && entry.hadFailure ? 15_000 : isOwnProfile ? 5 * 60_000 : 10 * 60_000;
    if (entry && entry.status === 'done' && Date.now() - entry.ts < ttlMs) {
      return entry;
    }
    if (entry && entry.inFlight) {
      return entry;
    }

    let isBackgroundRefresh = false;
    if (!entry) {
      entry = {
        userId: uid,
        screenName: lowerHandle,
        ts: Date.now(),
        status: 'loading',
        hadFailure: false,
        results: { videos: 'unknown', photos: 'unknown', live: 'unknown' },
        inFlight: null,
        liveEnabled: Boolean(liveEnabled),
      };
      state.profileMediaCache.set(uid, entry);
      while (state.profileMediaCache.size > 100) {
        const oldest = state.profileMediaCache.keys().next().value;
        if (oldest === undefined || oldest === uid) break;
        state.profileMediaCache.delete(oldest);
      }
    } else {
      const expired = entry.status === 'done' && Date.now() - entry.ts >= ttlMs;
      entry.liveEnabled = Boolean(liveEnabled);
      // Keep previously settled tabs interactive during TTL background refresh instead of freezing them
      isBackgroundRefresh = expired && !entry.hadFailure;
      if (!isBackgroundRefresh) {
        entry.status = 'loading';
      }
      if (expired) {
        for (const k of PROFILE_MEDIA_KINDS) {
          if (entry.results[k] !== 'has') {
            entry.results[k] = 'unknown';
          }
        }
      }
    }

    if (userRec.statusesCount === 0) {
      entry.results = { videos: 'empty', photos: 'empty', live: 'empty' };
      entry.hadFailure = false;
      entry.status = 'done';
      entry.ts = Date.now();
      return entry;
    }

    if (userRec.mediaCount === 0) {
      entry.results.videos = 'empty';
      entry.results.photos = 'empty';
    }
    if (!liveEnabled) {
      entry.results.live = 'empty';
    }

    const kindsToProbe = PROFILE_MEDIA_KINDS.filter((k) => entry.results[k] === 'unknown');
    if (kindsToProbe.length === 0) {
      entry.hadFailure = false;
      entry.status = 'done';
      entry.ts = Date.now();
      return entry;
    }

    const runPromise = Promise.all(
      kindsToProbe.map(async (kind) => {
        const verdict = await probeSingleProfileMediaKind(userRec, kind);
        // Preserve any fresher passive XHR verdict that arrived while probing
        if (entry.results[kind] === 'unknown') {
          entry.results[kind] = verdict;
        }
      })
    )
      .catch(() => {})
      .finally(() => {
        entry.inFlight = null;
        entry.hadFailure = kindsToProbe.some((k) => entry.results[k] === 'unknown');
        entry.status = 'done';
        entry.ts = Date.now();
        scheduleScan();
      });

    entry.inFlight = runPromise;
    return entry;
  }

  function computeVisibleMediaKinds(probeEntry, userRec, activeMediaKind, liveEnabled) {
    if (!probeEntry || probeEntry.status !== 'done') return null;
    const r = probeEntry.results || {};
    const visible = [];
    for (const kind of PROFILE_MEDIA_KINDS) {
      const verdict = r[kind] || 'unknown';
      if (verdict === 'has') {
        visible.push(kind);
      } else if (verdict === 'empty') {
        continue;
      } else {
        // Fail-safe on transient network/API error ('unknown')
        if (kind === 'videos' || kind === 'photos') {
          if (userRec && userRec.mediaCount === 0) continue;
          visible.push(kind);
        } else if (kind === 'live') {
          if (liveEnabled && activeMediaKind === 'live') {
            visible.push(kind);
          }
        }
      }
    }
    return visible;
  }

  function getProfileMediaLabels(tablist) {
    const manualLang = state.config && state.config.language;
    if (manualLang && manualLang !== 'auto') {
      if (manualLang === 'zh-CN') return { videos: '视频', photos: '照片', live: '直播' };
      if (manualLang === 'zh-TW') return { videos: '影片', photos: '相片', live: '直播' };
      if (manualLang === 'ja') return { videos: '動画', photos: '写真', live: 'ライブ' };
      if (manualLang === 'ko') return { videos: '동영상', photos: '사진', live: '실시간' };
      if (manualLang === 'es') return { videos: 'Videos', photos: 'Fotos', live: 'En directo' };
      return { videos: 'Videos', photos: 'Photos', live: 'Live' };
    }
    let siblingTexts = '';
    if (tablist) {
      const tabs = tablist.querySelectorAll(
        'a[role="tab"]:not(.xenh-media-tab-link):not(.xenh-likes-tab-link)'
      );
      for (const tabEl of tabs) {
        siblingTexts += ' ' + (tabEl.textContent || '');
      }
    }
    if (/帖子|回复|转帖|精选/.test(siblingTexts)) {
      return { videos: '视频', photos: '照片', live: '直播' };
    }
    if (/貼文|回覆|轉發|精選/.test(siblingTexts)) {
      return { videos: '影片', photos: '相片', live: '直播' };
    }
    if (/ポスト|返信|リポスト/.test(siblingTexts)) {
      return { videos: '動画', photos: '写真', live: 'ライブ' };
    }
    if (/게시물|답글|재게시/.test(siblingTexts)) {
      return { videos: '동영상', photos: '사진', live: '실시간' };
    }
    if (/Publicaciones|Respuestas|Destacados|Multimedia/i.test(siblingTexts)) {
      return { videos: 'Videos', photos: 'Fotos', live: 'En directo' };
    }

    const lang = (
      (document.documentElement && document.documentElement.getAttribute('lang')) ||
      ''
    ).toLowerCase();
    if (lang.startsWith('zh-tw') || lang.startsWith('zh-hk') || lang.startsWith('zh-hant')) {
      return { videos: '影片', photos: '相片', live: '直播' };
    }
    if (lang.startsWith('zh')) {
      return { videos: '视频', photos: '照片', live: '直播' };
    }
    if (lang.startsWith('ja')) {
      return { videos: '動画', photos: '写真', live: 'ライブ' };
    }
    if (lang.startsWith('ko')) {
      return { videos: '동영상', photos: '사진', live: '실시간' };
    }
    if (lang.startsWith('es')) {
      return { videos: 'Videos', photos: 'Fotos', live: 'En directo' };
    }
    return { videos: 'Videos', photos: 'Photos', live: 'Live' };
  }

  function isNonTransparentBg(bg) {
    if (!bg || typeof bg !== 'string') return false;
    const norm = bg.replace(/\s+/g, '').toLowerCase();
    return Boolean(norm && norm !== 'transparent' && norm !== 'rgba(0,0,0,0)');
  }

  function findLeafTextSpan(root) {
    if (!root) return null;
    const spans = root.querySelectorAll('span');
    for (const sp of spans) {
      if (sp.closest && sp.closest('svg')) continue;
      if (sp.children.length > 0) continue;
      const txt = (sp.textContent || '').trim();
      if (txt) return sp;
    }
    return null;
  }

  function findActiveIndicatorInTab(tabLink) {
    if (!tabLink) return null;
    const divs = tabLink.querySelectorAll('div');
    // Check from deepest/last to first — X's underline indicator is always a leaf empty <div>
    for (let i = divs.length - 1; i >= 0; i--) {
      const d = divs[i];
      if (d.children.length > 0) continue;
      if ((d.textContent || '').trim()) continue;
      const inlineBg = d.style && d.style.backgroundColor;
      if (isNonTransparentBg(inlineBg)) return d;
      try {
        const csBg = getComputedStyle(d).backgroundColor;
        if (isNonTransparentBg(csBg)) return d;
      } catch (_) {}
    }
    return null;
  }

  function findEmptyIndicatorSibling(textSpan, tabLink) {
    let cur = textSpan ? textSpan.parentElement : null;
    while (cur && cur !== tabLink) {
      for (let i = cur.children.length - 1; i >= 0; i--) {
        const ch = cur.children[i];
        if (ch.tagName === 'DIV' && ch.children.length === 0 && !(ch.textContent || '').trim()) {
          return { container: cur, indicator: ch };
        }
      }
      cur = cur.parentElement;
    }
    return {
      container: textSpan && textSpan.parentElement ? textSpan.parentElement : tabLink,
      indicator: null,
    };
  }

  function captureNativeTabTemplates(tablist, origMediaLink, origMediaSlot) {
    const nativeTabs = Array.from(
      tablist.querySelectorAll('[role="tab"]:not(.xenh-media-tab-link):not(.xenh-likes-tab-link)')
    );

    // 1. Pick the cleanest native INACTIVE plain tab (e.g. "转帖" or "回复") to clone 1:1
    const plainInactiveTabs = nativeTabs.filter(
      (t) =>
        t !== origMediaLink &&
        t.getAttribute('aria-selected') !== 'true' &&
        !t.querySelector('svg') &&
        t.getAttribute('aria-haspopup') !== 'menu'
    );
    const nonHoveredInactive = plainInactiveTabs.find((t) => {
      try {
        return !t.matches(':hover');
      } catch (_) {
        return true;
      }
    });
    const inactiveTab =
      nonHoveredInactive ||
      plainInactiveTabs[0] ||
      nativeTabs.find((t) => t !== origMediaLink && t.getAttribute('aria-selected') !== 'true') ||
      nativeTabs.find((t) => t !== origMediaLink) ||
      origMediaLink;

    let inactiveSlot = inactiveTab;
    while (inactiveSlot && inactiveSlot.parentElement !== tablist) {
      inactiveSlot = inactiveSlot.parentElement;
    }
    if (!inactiveSlot || inactiveSlot.parentElement !== tablist) {
      inactiveSlot = origMediaSlot;
    }

    // 2. Capture native ACTIVE tab styling + exact indicator bar from whichever native tab is active
    const activeTab = nativeTabs.find((t) => t.getAttribute('aria-selected') === 'true') || null;
    if (activeTab) {
      const activeIndicator = findActiveIndicatorInTab(activeTab);
      const activeSpan = findLeafTextSpan(activeTab);
      const activeContainer =
        (activeIndicator && activeIndicator.parentElement && activeIndicator.parentElement !== activeTab
          ? activeIndicator.parentElement
          : null) ||
        (activeSpan ? activeSpan.parentElement : null);

      let indicatorBg = '';
      if (activeIndicator) {
        indicatorBg = (activeIndicator.style && activeIndicator.style.backgroundColor) || '';
        if (!isNonTransparentBg(indicatorBg)) {
          try {
            indicatorBg = getComputedStyle(activeIndicator).backgroundColor || '';
          } catch (_) {}
        }
      }

      if (activeContainer) {
        const prevTpl = state.nativeActiveTabTemplate;
        let computedActiveColor = '';
        let computedActiveWeight = '';
        try {
          const cs = getComputedStyle(activeContainer);
          if (cs && cs.color) computedActiveColor = cs.color;
          if (cs && cs.fontWeight) computedActiveWeight = cs.fontWeight;
        } catch (_) {}
        state.nativeActiveTabTemplate = {
          containerClassName: activeContainer.className || '',
          containerStyle: activeContainer.getAttribute('style') || '',
          spanClassName: activeSpan ? activeSpan.className || '' : '',
          spanStyle: activeSpan ? activeSpan.getAttribute('style') || '' : '',
          indicatorTemplate: activeIndicator
            ? activeIndicator.cloneNode(true)
            : (prevTpl && prevTpl.indicatorTemplate) || null,
          indicatorBg: isNonTransparentBg(indicatorBg)
            ? indicatorBg
            : (prevTpl && prevTpl.indicatorBg) || '',
          computedActiveColor,
          computedActiveWeight,
        };
      }
    }

    const inactiveSpan = findLeafTextSpan(inactiveTab);
    const inactiveStruct = findEmptyIndicatorSibling(inactiveSpan, inactiveTab);
    const inactiveSig = [
      inactiveSlot ? inactiveSlot.className || '' : '',
      inactiveTab ? inactiveTab.className || '' : '',
      inactiveStruct.container ? inactiveStruct.container.className || '' : '',
      inactiveStruct.container ? inactiveStruct.container.getAttribute('style') || '' : '',
      state.nativeActiveTabTemplate ? state.nativeActiveTabTemplate.containerClassName : '',
      state.nativeActiveTabTemplate ? state.nativeActiveTabTemplate.containerStyle : '',
      state.nativeActiveTabTemplate ? state.nativeActiveTabTemplate.indicatorBg : '',
    ].join('~');

    return {
      inactiveSlot,
      activeTpl: state.nativeActiveTabTemplate,
      templateSig: inactiveSig,
    };
  }

  function buildClonedMediaTabSlot({
    kind,
    label,
    targetUrl,
    isSelected,
    handle,
    inactiveSlot,
    activeTpl,
    tablist,
    origMediaLink,
    hoverBg,
  }) {
    const slot = inactiveSlot.cloneNode(true);
    slot._xenhOwn = true;
    slot.removeAttribute('data-xenh-media-orig');
    slot.setAttribute('data-xenh-media-tab', kind);
    slot.setAttribute('data-xenh-media-handle', handle);
    slot.setAttribute('data-xenh-own', '1');

    const link =
      slot.getAttribute('role') === 'tab' ? slot : slot.querySelector('[role="tab"], a');
    if (!link) return null;

    link.classList.add('xenh-media-tab-link', 'xenh-cloned-tab');
    link.setAttribute('role', 'tab');
    link.setAttribute('aria-selected', String(Boolean(isSelected)));
    link.setAttribute('tabindex', isSelected ? '0' : '-1');
    link.removeAttribute('aria-haspopup');
    link.removeAttribute('aria-expanded');
    if (link.tagName === 'A') {
      link.setAttribute('href', targetUrl);
    } else if (slot.tagName === 'A') {
      slot.setAttribute('href', targetUrl);
    } else {
      const innerA = link.querySelector('a[href]') || (link.closest && link.closest('a[href]'));
      if (innerA) innerA.setAttribute('href', targetUrl);
    }
    if (link.style && typeof link.style.removeProperty === 'function') {
      link.style.removeProperty('background-color');
    }
    link.style.setProperty('--xenh-tab-hover', hoverBg);

    // Strip any stray <svg> (e.g. if origMediaSlot was the only fallback template)
    link.querySelectorAll('svg').forEach((svg) => svg.remove());

    const textSpan = findLeafTextSpan(link);
    const { container, indicator } = findEmptyIndicatorSibling(textSpan, link);

    if (textSpan) {
      textSpan.textContent = label;
    } else {
      link.textContent = label;
    }

    if (isSelected) {
      if (activeTpl) {
        if (container && container !== link) {
          if (activeTpl.containerClassName) container.className = activeTpl.containerClassName;
          if (activeTpl.containerStyle) {
            container.setAttribute('style', activeTpl.containerStyle);
          } else {
            container.removeAttribute('style');
            if (activeTpl.computedActiveColor) {
              container.style.color = activeTpl.computedActiveColor;
            }
          }
        }
        if (textSpan) {
          if (activeTpl.spanClassName) textSpan.className = activeTpl.spanClassName;
          if (activeTpl.spanStyle) textSpan.setAttribute('style', activeTpl.spanStyle);
          else textSpan.removeAttribute('style');
        }
        if (activeTpl.indicatorTemplate) {
          const clonedBar = activeTpl.indicatorTemplate.cloneNode(true);
          if (indicator && indicator.parentElement) {
            indicator.parentElement.replaceChild(clonedBar, indicator);
          } else if (container) {
            container.appendChild(clonedBar);
          }
        } else if (container) {
          const fbBar = document.createElement('div');
          fbBar.className = 'xenh-media-tab-fallback-indicator';
          if (isNonTransparentBg(activeTpl.indicatorBg)) {
            fbBar.style.backgroundColor = activeTpl.indicatorBg;
          }
          if (indicator && indicator.parentElement) {
            indicator.parentElement.replaceChild(fbBar, indicator);
          } else {
            container.appendChild(fbBar);
          }
        }
      } else if (container) {
        const fbBar = document.createElement('div');
        fbBar.className = 'xenh-media-tab-fallback-indicator';
        if (indicator && indicator.parentElement) {
          indicator.parentElement.replaceChild(fbBar, indicator);
        } else {
          container.appendChild(fbBar);
        }
      }
    } else {
      // Ensure inactive clone has no leftover active bar (if origMediaSlot was active when cloned)
      const strayActiveBar = findActiveIndicatorInTab(link);
      if (strayActiveBar) {
        strayActiveBar.className = '';
        strayActiveBar.removeAttribute('style');
      }
    }

    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const curRoute = parseProfileRoute();
      if (
        curRoute &&
        curRoute.isMediaSub &&
        curRoute.activeMediaKind === kind &&
        !isInlineLikesViewRequested()
      ) {
        return;
      }
      navigateProfileMediaSpa(targetUrl, tablist, origMediaLink, handle);
    });

    return slot;
  }

  function findRouterHistoryFast(el) {
    if (!el) return null;
    try {
      return (
        walkFiber(el, 45, (cur) => {
          const snCtx = cur.stateNode && cur.stateNode.context;
          if (snCtx && typeof snCtx.push === 'function' && snCtx.location) return snCtx;
          const p = cur.memoizedProps;
          if (p && p.history && typeof p.history.push === 'function') return p.history;
          return undefined;
        }) || null
      );
    } catch (_) {
      return null;
    }
  }

  function navigateProfileMediaSpa(targetUrl, tablist, origMediaLink, handle, options) {
    const useReplace = Boolean(options && options.replace);
    const lockScroll =
      options && typeof options.lockScroll === 'boolean' ? options.lockScroll : !useReplace;
    const liveTablist =
      tablist && tablist.isConnected
        ? tablist
        : document.querySelector('[data-testid="primaryColumn"] [role="tablist"]') || tablist;
    const liveLink = origMediaLink && origMediaLink.isConnected ? origMediaLink : null;

    // 1. Prefer X's native React Router history.push/replace (zero full reload, lockScroll preserved)
    const routerHistory =
      findRouterHistoryFast(liveLink) ||
      findRouterHistoryFast(liveTablist) ||
      findRouterHistoryFast(getPrimaryColumn());
    const navMethod = useReplace ? 'replace' : 'push';
    if (routerHistory && typeof routerHistory[navMethod] === 'function') {
      try {
        if (rawWin && typeof rawWin.Object === 'function') {
          const navState = new rawWin.Object();
          navState.lockScroll = lockScroll;
          routerHistory[navMethod](targetUrl, navState);
        } else {
          routerHistory[navMethod](targetUrl);
        }
        scheduleScan();
        setTimeout(scheduleScan, 60);
        return;
      } catch (_) {}
    }

    // 2. Universal History API + popstate fallback
    try {
      const targetWin = rawWin && rawWin.history ? rawWin : window;
      if (useReplace && typeof targetWin.history.replaceState === 'function') {
        targetWin.history.replaceState(null, '', targetUrl);
      } else {
        targetWin.history.pushState(null, '', targetUrl);
      }
      if (typeof targetWin.PopStateEvent === 'function') {
        let evInit;
        if (targetWin.Object) {
          evInit = new targetWin.Object();
          evInit.state = targetWin.history.state;
        } else {
          evInit = { state: targetWin.history.state };
        }
        targetWin.dispatchEvent(new targetWin.PopStateEvent('popstate', evInit));
      } else {
        window.dispatchEvent(new Event('popstate'));
      }
      scheduleScan();
      setTimeout(scheduleScan, 60);
    } catch (_) {
      if (useReplace) location.replace(targetUrl);
      else location.assign(targetUrl);
    }
  }

  function restoreProfileMediaTabsInTablist(tablist) {
    if (!tablist) return;
    tablist.querySelectorAll('[data-xenh-media-tab]').forEach((el) => el.remove());
    tablist.querySelectorAll('[data-xenh-media-orig="1"]').forEach((el) => {
      el.removeAttribute('data-xenh-media-orig');
    });
    if (tablist.dataset) {
      delete tablist.dataset.xenhMediaSig;
      delete tablist.dataset.xenhMediaFastSig;
    }
  }

  let profileMediaTabsMayExist = true; // conservative initial value: first pass may clean up

  function restoreAllProfileMediaTabs() {
    if (!profileMediaTabsMayExist) return;
    profileMediaTabsMayExist = false;
    document.querySelectorAll('[data-xenh-media-tab]').forEach((el) => el.remove());
    document.querySelectorAll('[data-xenh-media-orig="1"]').forEach((el) => {
      el.removeAttribute('data-xenh-media-orig');
    });
    document.querySelectorAll('[role="tablist"]').forEach((tl) => {
      if (tl.dataset) {
        delete tl.dataset.xenhMediaSig;
        delete tl.dataset.xenhMediaFastSig;
      }
    });
  }

  function findProfileTablistAndMediaSlot(primary, handle) {
    const tablists = primary.querySelectorAll('nav [role="tablist"], [role="tablist"]');
    const mediaLabelRe = /^(媒体|媒體|视频|影片|照片|相片|直播|media|videos?|photos?|live|メディア|動画|写真|ライブ|미디어|동영상|사진|실시간)$/i;
    for (const tablist of tablists) {
      const nativeTabs = tablist.querySelectorAll(
        '[role="tab"]:not(.xenh-media-tab-link):not(.xenh-likes-tab-link)'
      );
      let origMediaLink = null;
      let belongsToProfile = false;
      for (const t of nativeTabs) {
        const a =
          t.tagName === 'A'
            ? t
            : t.querySelector('a[href]') || (t.closest && t.closest('a[href]'));
        const hrefPath = ((a && a.getAttribute('href')) || '').split('?')[0].toLowerCase();
        if (
          hrefPath === `/${handle}` ||
          hrefPath === `/${handle}/` ||
          hrefPath === `/${handle}/all` ||
          hrefPath === `/${handle}/with_replies` ||
          hrefPath === `/${handle}/reposts` ||
          hrefPath === `/${handle}/highlights` ||
          hrefPath === `/${handle}/articles`
        ) {
          belongsToProfile = true;
        }
        if (hrefPath === `/${handle}/media` || hrefPath === `/${handle}/media/`) {
          origMediaLink = t;
          belongsToProfile = true;
        }
      }
      if (belongsToProfile && !origMediaLink) {
        for (const t of nativeTabs) {
          if (t.getAttribute('aria-haspopup') === 'menu') {
            const label = (t.textContent || '').replace(/\s+/g, ' ').trim();
            if (mediaLabelRe.test(label)) {
              origMediaLink = t;
              break;
            }
          }
        }
      }
      if (belongsToProfile && origMediaLink) {
        let slot = origMediaLink;
        while (slot && slot.parentElement !== tablist) {
          slot = slot.parentElement;
        }
        if (slot && slot.parentElement === tablist) {
          return { tablist, origMediaLink, origMediaSlot: slot };
        }
      }
    }
    return null;
  }

  // inspectProfileTabContext walks two 45-deep fiber chains and may scan __INITIAL_STATE__;
  // reuse its result for the same tablist/handle for a few seconds.
  const profileTabCtxCache = new WeakMap(); // tablist -> { handle, ctx, ts }

  function getCachedProfileTabContext(tablist, origMediaLink, handle) {
    const hit = profileTabCtxCache.get(tablist);
    if (hit && hit.handle === handle) {
      const ttl = hit.ctx.userRec ? 3000 : 1500;
      if (Date.now() - hit.ts < ttl) {
        const fresh = hit.ctx.userRec
          ? state.profileUserByHandle.get(handle) ||
            state.profileUserById.get(String(hit.ctx.userRec.userId)) ||
            hit.ctx.userRec
          : state.profileUserByHandle.get(handle) || null;
        return { ...hit.ctx, userRec: fresh };
      }
    }
    const ctx = inspectProfileTabContext(tablist, origMediaLink, handle);
    profileTabCtxCache.set(tablist, { handle, ctx, ts: Date.now() });
    return ctx;
  }

  function readQuickNativeActiveTabSig(tablist) {
    const activeTab = tablist.querySelector(
      '[role="tab"][aria-selected="true"]:not(.xenh-media-tab-link):not(.xenh-likes-tab-link)'
    );
    return activeTab ? `${activeTab.getAttribute('href') || ''}:${activeTab.className || ''}` : '';
  }

  function processProfileMediaTabs() {
    if (!state.config.expandProfileMediaTabs) {
      restoreAllProfileMediaTabs();
      return;
    }

    const route = parseProfileRoute();
    if (!route) {
      restoreAllProfileMediaTabs();
      return;
    }
    const primary = getPrimaryColumn() || document.querySelector('main');
    if (!primary) {
      restoreAllProfileMediaTabs();
      return;
    }

    const found = findProfileTablistAndMediaSlot(primary, route.handle);
    if (!found) return;
    const { tablist, origMediaLink, origMediaSlot } = found;

    // If React reused the same tablist across profile navigations, clear stale handle's injected tabs immediately
    const existingInjected = Array.from(tablist.querySelectorAll('[data-xenh-media-tab]'));
    if (
      existingInjected.length > 0 &&
      existingInjected.some((el) => el.getAttribute('data-xenh-media-handle') !== route.handle)
    ) {
      restoreProfileMediaTabsInTablist(tablist);
    }

    const ctx = getCachedProfileTabContext(tablist, origMediaLink, route.handle);
    if (!ctx.redesignEnabled) {
      restoreProfileMediaTabsInTablist(tablist);
      return;
    }

    const probeEntry = ensureProfileMediaProbe(ctx.userRec, ctx.liveEnabled);
    if (!probeEntry) {
      // Profile became blocked/protected or userRec unavailable: restore native media tab
      restoreProfileMediaTabsInTablist(tablist);
      return;
    }
    const visibleKinds = computeVisibleMediaKinds(
      probeEntry,
      ctx.userRec,
      route.activeMediaKind,
      ctx.liveEnabled
    );

    // Wait for first-time probe to settle before swapping to avoid flashing empty tabs (like Live)
    if (visibleKinds === null) return;

    const effectiveActiveKind =
      route.isMediaSub && !route.filterParam && visibleKinds.length > 0 && !visibleKinds.includes(route.activeMediaKind)
        ? visibleKinds[0]
        : route.activeMediaKind;

    const labels = getProfileMediaLabels(tablist);
    const theme = getThemePalette();
    const inlineLikesActive = isInlineLikesViewRequested();
    const currentSlots = Array.from(tablist.querySelectorAll('[data-xenh-media-tab]'));
    const origAlreadyHidden = origMediaSlot.getAttribute('data-xenh-media-orig') === '1';
    const fastMediaSig = [
      route.handle,
      effectiveActiveKind,
      inlineLikesActive ? '1' : '0',
      visibleKinds.join(','),
      labels.videos,
      labels.photos,
      labels.live,
      theme.mode,
      theme.accent,
      readQuickNativeActiveTabSig(tablist),
    ].join('|');
    if (
      tablist.dataset &&
      tablist.dataset.xenhMediaFastSig === fastMediaSig &&
      origAlreadyHidden &&
      currentSlots.length === visibleKinds.length &&
      currentSlots.every((el, idx) => el.getAttribute('data-xenh-media-tab') === visibleKinds[idx])
    ) {
      return;
    }

    const hoverBg =
      theme.mode === 'light'
        ? 'rgba(15, 20, 25, 0.1)'
        : theme.mode === 'dim'
          ? 'rgba(247, 249, 249, 0.1)'
          : 'rgba(231, 233, 234, 0.1)';
    const { inactiveSlot, activeTpl, templateSig } = captureNativeTabTemplates(
      tablist,
      origMediaLink,
      origMediaSlot
    );
    const renderSig = [
      route.handle,
      effectiveActiveKind,
      inlineLikesActive ? '1' : '0',
      visibleKinds.join(','),
      labels.videos,
      labels.photos,
      labels.live,
      theme.mode,
      theme.accent,
      templateSig,
    ].join('|');

    if (
      tablist.dataset &&
      tablist.dataset.xenhMediaSig === renderSig &&
      origAlreadyHidden &&
      currentSlots.length === visibleKinds.length &&
      currentSlots.every((el, idx) => el.getAttribute('data-xenh-media-tab') === visibleKinds[idx])
    ) {
      tablist.dataset.xenhMediaFastSig = fastMediaSig;
      return;
    }

    // Hide X's original collapsible "媒体" tab non-destructively so React stays intact
    origMediaSlot.setAttribute('data-xenh-media-orig', '1');
    profileMediaTabsMayExist = true;

    // Remove previous injected tabs before rendering the new exact set
    currentSlots.forEach((el) => el.remove());

    for (const kind of visibleKinds) {
      const spec = PROFILE_MEDIA_OPS[kind];
      const targetUrl = `/${route.rawHandle}/media?filter=${spec.filterParam}`;
      const isSelected = route.isMediaSub && effectiveActiveKind === kind && !inlineLikesActive;

      const slot = buildClonedMediaTabSlot({
        kind,
        label: labels[kind],
        targetUrl,
        isSelected,
        handle: route.handle,
        inactiveSlot,
        activeTpl,
        tablist,
        origMediaLink,
        hoverBg,
      });
      if (slot) {
        tablist.insertBefore(slot, origMediaSlot);
      }
    }

    if (tablist.dataset) {
      tablist.dataset.xenhMediaSig = renderSig;
      tablist.dataset.xenhMediaFastSig = fastMediaSig;
    }
  }

  // =========================================================================
  // 6.6. Restore Inline Profile "Likes" Tab Right Next to "Reposts" (Own Profile)
  // =========================================================================
  const PROFILE_LIKES_HISTORY_URL = '/i/history/likes';
  const PROFILE_LIKES_QUERY_PARAM = 'xenh_tab';
  const PROFILE_LIKES_QUERY_VALUE = 'likes';
  const DEFAULT_LIKES_GQL_IDS = Object.freeze({
    Likes: 'ZjyvI1V9gajq5eclHCObzA',
    FavoriteTweet: 'lI07N6Otwv1PhnEgXILM7A',
    UnfavoriteTweet: 'ZYKSe-w7KEslx3JhSIk5LA',
    CreateBookmark: 'aoDbu3RHznuiSkQ9aNM67Q',
    DeleteBookmark: 'Wlmlj2-xzyS1GN3a6cj-mQ',
  });
  let profileLikesTabMayExist = true; // conservative initial value: first pass may clean up
  let inlineLikesViewMounted = true; // conservative initial value: first pass may clean up
  let wasInlineLikesActive = false;
  let inlineLikesSentinelObserver = null;
  let inlineLikesVideoObserver = null;

  const NATIVE_VOLUME_KEY_LEGACY = 'volume';
  const NATIVE_VOLUME_KEY_XWEB = 'x-video:volume';
  const videoVolumeSync = {
    installed: false,
    volume: null, // null until resolved from X storage or live native player
    pendingNativePush: false, // true after user adjusted volume in inline Likes
    lastSource: '', // 'native' | 'likes' | 'storage'
    lastLikesSetAt: 0,
    lastNativeSliderInteractAt: 0,
    lastNativeInteractAt: 0,
    likesVersion: 0,
    seenNativeVolume: new WeakMap(), // HTMLVideoElement -> last observed volume
    nativeSyncedVersion: new WeakMap(), // HTMLVideoElement -> likesVersion pushed
    nativePushCounts: new WeakMap(), // HTMLVideoElement -> { ver, count } loop guard
    xwebStore: null,
    xwebStoreCheckedAt: 0,
    sessionMuted: false, // Play with synced volume by default; only mute at 0%, explicit mute, or NotAllowedError fallback
    userExplicitMute: false,
    lastNonZeroVolume: 0.5,
  };

  const VOLUME_EPSILON = 0.0005;
  const MIN_AUDIBLE_VOLUME = 0.00001;

  function normalizeVideoVolume(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return null;
    const clamped = Math.min(1, Math.max(0, n));
    return clamped <= MIN_AUDIBLE_VOLUME ? 0 : Math.round(clamped * 100000) / 100000;
  }

  function parseStoredVideoVolume(raw) {
    if (raw === null || raw === undefined) return null;
    if (typeof raw === 'number') return normalizeVideoVolume(raw);
    const s = String(raw).trim();
    if (!s) return null;
    const direct = normalizeVideoVolume(Number(s));
    if (direct !== null) return direct;
    if (s.startsWith('{')) {
      try {
        const obj = JSON.parse(s);
        if (obj && typeof obj === 'object') {
          const nested = normalizeVideoVolume(obj.volume);
          if (nested !== null) return nested;
        }
      } catch (_) {}
    }
    return null;
  }

  function videoVolumesEqual(a, b) {
    return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= VOLUME_EPSILON;
  }

  function isZeroVideoVolume(val) {
    const v = normalizeVideoVolume(val);
    return v !== null && v <= MIN_AUDIBLE_VOLUME;
  }

  function isXWebVolumeClient() {
    try {
      if (rawWin && rawWin.webpackChunk_twitter_responsive_web) return false;
      if (document.querySelector('script[src*="/x-web/"]')) return true;
    } catch (_) {}
    return false;
  }

  function findXWebVolumeStore() {
    if (rawWin && rawWin.webpackChunk_twitter_responsive_web) return null;
    if (
      videoVolumeSync.xwebStore &&
      typeof videoVolumeSync.xwebStore.getVolume === 'function' &&
      typeof videoVolumeSync.xwebStore.setVolume === 'function'
    ) {
      return videoVolumeSync.xwebStore;
    }
    const now = Date.now();
    if (now - videoVolumeSync.xwebStoreCheckedAt < 3000) return null;
    videoVolumeSync.xwebStoreCheckedAt = now;

    const anchors = [
      getPrimaryColumn(),
      document.querySelector('[data-testid="videoPlayer"]'),
      document.querySelector('main'),
    ];
    for (const el of anchors) {
      if (!el) continue;
      const found = walkFiber(el, 120, (cur) => {
        try {
          const val = cur && cur.memoizedProps && cur.memoizedProps.value;
          if (
            val &&
            typeof val === 'object' &&
            typeof val.getVolume === 'function' &&
            typeof val.setVolume === 'function' &&
            typeof val.subscribe === 'function'
          ) {
            return val;
          }
        } catch (_) {}
        return undefined;
      });
      if (found) {
        videoVolumeSync.xwebStore = found;
        return found;
      }
    }
    return null;
  }

  function readNativeStoredVideoVolume() {
    const keys = isXWebVolumeClient()
      ? [NATIVE_VOLUME_KEY_XWEB, NATIVE_VOLUME_KEY_LEGACY]
      : [NATIVE_VOLUME_KEY_LEGACY, NATIVE_VOLUME_KEY_XWEB];
    for (const k of keys) {
      try {
        const parsed = parseStoredVideoVolume(localStorage.getItem(k));
        if (parsed !== null) return parsed;
      } catch (_) {}
    }
    return null;
  }

  function formatStoredVolumePreservingFormat(existingRaw, numericVol) {
    const str = String(numericVol);
    if (typeof existingRaw === 'string' && existingRaw.trim().startsWith('{')) {
      try {
        const obj = JSON.parse(existingRaw);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          obj.volume = numericVol;
          return JSON.stringify(obj);
        }
      } catch (_) {}
    }
    return str;
  }

  function writeNativeStoredVideoVolume(vol, { fromNative = false } = {}) {
    const v = normalizeVideoVolume(vol);
    if (v === null) return;
    const isXWeb = isXWebVolumeClient();
    try {
      const curLegacy = localStorage.getItem(NATIVE_VOLUME_KEY_LEGACY);
      const curXWeb = localStorage.getItem(NATIVE_VOLUME_KEY_XWEB);
      if (!fromNative || !isXWeb || curLegacy !== null) {
        const nextLegacy = formatStoredVolumePreservingFormat(curLegacy, v);
        if (curLegacy !== nextLegacy) localStorage.setItem(NATIVE_VOLUME_KEY_LEGACY, nextLegacy);
      }
      if (isXWeb || curXWeb !== null) {
        const nextXWeb = formatStoredVolumePreservingFormat(curXWeb, v);
        if (curXWeb !== nextXWeb) localStorage.setItem(NATIVE_VOLUME_KEY_XWEB, nextXWeb);
      }
    } catch (_) {}
  }

  function isInlineLikesVideoElement(el) {
    if (!el || el.tagName !== 'VIDEO') return false;
    return (
      el.classList.contains('xenh-plikes-video') ||
      Boolean(el.closest && el.closest('#xenh-profile-likes-feed'))
    );
  }

  function isGifVideoElement(video) {
    if (!video || video.tagName !== 'VIDEO') return false;
    if (video.getAttribute('data-xenh-gif') === '1') return true;
    const src = String(video.currentSrc || video.getAttribute('src') || '');
    if (src.includes('/tweet_video/')) return true;
    if (isInlineLikesVideoElement(video)) return false;
    try {
      if (video.querySelector('source[src*="/tweet_video/"]')) return true;
      if (video.closest && video.closest('[data-testid="gifPlayer"]')) return true;
      if (video.loop && video.muted && src && !src.startsWith('blob:') && /\.mp4(?:\?|$)/i.test(src)) {
        const player =
          video.closest && video.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"]');
        if (player && /\bgif\b/i.test(String(player.getAttribute('aria-label') || ''))) {
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function setVideoVolumeSilently(video, vol) {
    if (!video || video.tagName !== 'VIDEO') return false;
    const v = normalizeVideoVolume(vol);
    if (v === null) return false;
    if (v > MIN_AUDIBLE_VOLUME) videoVolumeSync.lastNonZeroVolume = v;
    if (isInlineLikesVideoElement(video)) {
      video._xenhLastLikesVol = v;
    }
    if (videoVolumesEqual(video.volume, v)) {
      if (typeof video._xenhSyncVolumeUi === 'function') {
        try {
          video._xenhSyncVolumeUi();
        } catch (_) {}
      }
      return false;
    }
    try {
      video._xenhAppliedVolume = v;
      video._xenhAppliedAt = Date.now();
      video.volume = v;
      if (typeof video._xenhSyncVolumeUi === 'function') {
        try {
          video._xenhSyncVolumeUi();
        } catch (_) {}
      }
      return true;
    } catch (_) {
      video._xenhAppliedVolume = null;
      return false;
    }
  }

  function pushVolumeToNativeVideo(video, vol) {
    if (!video || video.tagName !== 'VIDEO' || isInlineLikesVideoElement(video) || isGifVideoElement(video)) {
      return false;
    }
    const ver = videoVolumeSync.likesVersion;
    const prev = videoVolumeSync.nativePushCounts.get(video);
    const count = prev && prev.ver === ver ? prev.count : 0;
    if (count >= 3) return false;
    videoVolumeSync.nativePushCounts.set(video, { ver, count: count + 1 });
    videoVolumeSync.nativeSyncedVersion.set(video, ver);
    const changed = setVideoVolumeSilently(video, vol);
    videoVolumeSync.seenNativeVolume.set(video, normalizeVideoVolume(vol));
    return changed;
  }

  function syncAllInlineLikesVideos(vol, excludeVideo) {
    const v = normalizeVideoVolume(vol);
    if (v === null) return;
    const feed = document.getElementById('xenh-profile-likes-feed');
    if (!feed) return;
    const videos = feed.querySelectorAll('video.xenh-plikes-video');
    for (const vid of videos) {
      if (vid === excludeVideo || isGifVideoElement(vid)) continue;
      setVideoVolumeSilently(vid, v);
    }
  }

  function syncMountedNativeVideos(vol) {
    const v = normalizeVideoVolume(vol);
    if (v === null) return;
    const videos = document.querySelectorAll('video');
    for (const vid of videos) {
      if (isInlineLikesVideoElement(vid) || isGifVideoElement(vid)) continue;
      pushVolumeToNativeVideo(vid, v);
    }
  }

  function resolveSyncedVideoVolume() {
    // 1. Live x-web volume store (if running x-web)
    const xwStore = findXWebVolumeStore();
    if (xwStore) {
      try {
        const sv = normalizeVideoVolume(xwStore.getVolume());
        if (sv !== null) {
          videoVolumeSync.volume = sv;
          return sv;
        }
      } catch (_) {}
    }

    // 2. X's own localStorage volume ('volume' on responsive-web, 'x-video:volume' on x-web)
    const stored = readNativeStoredVideoVolume();
    if (stored !== null) {
      if (
        videoVolumeSync.volume === null ||
        (!videoVolumesEqual(stored, videoVolumeSync.volume) &&
          Date.now() - videoVolumeSync.lastLikesSetAt > 400)
      ) {
        videoVolumeSync.volume = stored;
        videoVolumeSync.pendingNativePush = false;
      }
      return videoVolumeSync.volume;
    }

    // 3. Cached in-session volume observed from a native or Likes player
    if (videoVolumeSync.volume !== null) {
      return videoVolumeSync.volume;
    }

    // 4. Fallback: inspect any currently mounted non-GIF native video element
    try {
      const videos = document.querySelectorAll('video');
      for (const vid of videos) {
        if (isInlineLikesVideoElement(vid) || isGifVideoElement(vid)) continue;
        const nv = normalizeVideoVolume(vid.volume);
        if (nv !== null && (!videoVolumesEqual(nv, 1) || !vid.muted)) {
          videoVolumeSync.volume = nv;
          return nv;
        }
      }
    } catch (_) {}

    return 1;
  }

  function applySyncedVolumeToLikesVideo(video) {
    if (!video || isGifVideoElement(video)) return;
    ensureVideoVolumeSyncInstalled();
    const vol = resolveSyncedVideoVolume();
    setVideoVolumeSilently(video, vol);
  }

  function refreshVideoVolumeFromNativeStorage() {
    const stored = readNativeStoredVideoVolume();
    if (stored === null) return;
    if (videoVolumeSync.volume !== null && videoVolumesEqual(videoVolumeSync.volume, stored)) {
      return;
    }
    if (stored > MIN_AUDIBLE_VOLUME) {
      videoVolumeSync.lastNonZeroVolume = stored;
      if (!videoVolumeSync.userExplicitMute && videoVolumeSync.sessionMuted) {
        videoVolumeSync.sessionMuted = false;
        syncAllInlineLikesMuteState(false);
      }
    } else if (isZeroVideoVolume(stored)) {
      videoVolumeSync.sessionMuted = true;
      syncAllInlineLikesMuteState(true);
    }
    videoVolumeSync.volume = stored;
    videoVolumeSync.pendingNativePush = false;
    videoVolumeSync.lastSource = 'storage';
    syncAllInlineLikesVideos(stored, null);
  }

  function isProgrammaticVolumeChange(video, elVol) {
    if (typeof video._xenhAppliedVolume === 'number') {
      const withinWindow = Date.now() - (video._xenhAppliedAt || 0) < 450;
      const matches = withinWindow && videoVolumesEqual(elVol, video._xenhAppliedVolume);
      video._xenhAppliedVolume = null;
      return matches;
    }
    return false;
  }

  function ensureVideoVolumeSyncInstalled() {
    if (videoVolumeSync.installed) return;
    videoVolumeSync.installed = true;

    const initial = readNativeStoredVideoVolume();
    if (initial !== null && videoVolumeSync.volume === null) {
      videoVolumeSync.volume = initial;
      if (!isZeroVideoVolume(initial)) {
        videoVolumeSync.lastNonZeroVolume = initial;
      } else {
        videoVolumeSync.sessionMuted = true;
      }
    }

    let lastMoveCheckAt = 0;
    const markNativeInteraction = (target, isMove) => {
      if (!isElementNode(target)) return;
      const now = Date.now();
      // Throttle ALL pointermove checks (not just after touching a slider) so normal page
      // text selection / dragging never runs closest()+regex at 60-240Hz.
      if (isMove) {
        if (now - lastMoveCheckAt < 180) return;
        lastMoveCheckAt = now;
      }
      if (target.closest && target.closest('#xenh-profile-likes-feed')) return;

      const sliderEl =
        target.matches && target.matches('[role="slider"], input[type="range"]')
          ? target
          : target.closest && target.closest('[role="slider"], input[type="range"]');
      const aria = String(target.getAttribute('aria-label') || '');
      const isVolLabel = /volume|音量|ボリューム|볼륨|volumen/i.test(aria);
      if (sliderEl || isVolLabel) {
        videoVolumeSync.lastNativeSliderInteractAt = now;
        videoVolumeSync.lastNativeInteractAt = now;
        return;
      }
      if (
        !isMove &&
        (target.tagName === 'VIDEO' ||
          (target.closest &&
            target.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"]')))
      ) {
        videoVolumeSync.lastNativeInteractAt = now;
      }
    };

    document.addEventListener('pointerdown', (e) => markNativeInteraction(e.target, false), true);
    document.addEventListener(
      'pointermove',
      (e) => {
        if (e.buttons > 0) markNativeInteraction(e.target, true);
      },
      true
    );
    document.addEventListener('input', (e) => markNativeInteraction(e.target, false), true);
    document.addEventListener(
      'keydown',
      (e) => {
        if (
          e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight' ||
          e.key === 'm' ||
          e.key === 'M'
        ) {
          markNativeInteraction(e.target, false);
        }
      },
      true
    );

    const onNativeVideoReady = (e) => {
      const video = e && e.target;
      if (!video || video.tagName !== 'VIDEO') return;
      if (isInlineLikesVideoElement(video) || isGifVideoElement(video)) return;
      if (!videoVolumeSync.pendingNativePush || videoVolumeSync.volume === null) return;
      if (videoVolumeSync.nativeSyncedVersion.get(video) === videoVolumeSync.likesVersion) return;
      if (Date.now() - videoVolumeSync.lastNativeSliderInteractAt < 2000) return;
      if (!videoVolumesEqual(video.volume, videoVolumeSync.volume)) {
        pushVolumeToNativeVideo(video, videoVolumeSync.volume);
        writeNativeStoredVideoVolume(videoVolumeSync.volume, { fromNative: false });
      } else {
        videoVolumeSync.nativeSyncedVersion.set(video, videoVolumeSync.likesVersion);
      }
    };
    document.addEventListener('loadedmetadata', onNativeVideoReady, true);
    document.addEventListener('play', onNativeVideoReady, true);

    document.addEventListener(
      'volumechange',
      (e) => {
        const video = e && e.target;
        if (!video || video.tagName !== 'VIDEO') return;
        if (isGifVideoElement(video)) return;

        const elVol = normalizeVideoVolume(video.volume);
        if (elVol === null) return;

        if (isProgrammaticVolumeChange(video, elVol)) {
          if (!isInlineLikesVideoElement(video)) {
            videoVolumeSync.seenNativeVolume.set(video, elVol);
          }
          return;
        }

        // Branch 1: Volume adjusted inside our Inline Likes player -> sync to other Likes videos + X native player
        if (isInlineLikesVideoElement(video)) {
          const prevLikesVol = video._xenhLastLikesVol;
          // Clicking the mute icon toggles video.muted without changing video.volume: preserve volume %
          if (typeof prevLikesVol === 'number' && videoVolumesEqual(elVol, prevLikesVol)) {
            return;
          }
          video._xenhLastLikesVol = elVol;
          videoVolumeSync.volume = elVol;
          videoVolumeSync.likesVersion++;
          videoVolumeSync.pendingNativePush = true;
          videoVolumeSync.lastSource = 'likes';
          videoVolumeSync.lastLikesSetAt = Date.now();
          writeNativeStoredVideoVolume(elVol, { fromNative: false });
          const xwStore = findXWebVolumeStore();
          if (xwStore) {
            try {
              xwStore.setVolume(elVol);
            } catch (_) {}
          }
          syncAllInlineLikesVideos(elVol, video);
          syncMountedNativeVideos(elVol);
          return;
        }

        // Branch 2: Volume changed on X's native video player -> sync to Inline Likes
        const prevVol = videoVolumeSync.seenNativeVolume.get(video);
        const now = Date.now();
        const isRecentSlider = now - videoVolumeSync.lastNativeSliderInteractAt < 2500;
        const lsVol = readNativeStoredVideoVolume();

        // Guard 1: React often sets nativeVideo.muted = true on mount BEFORE initializing
        // nativeVideo.volume from storage (so volume is still browser-default 1.0). Ignore that
        // initial muted=true volumechange so we never flash 100% into Likes.
        if (prevVol === undefined && videoVolumesEqual(elVol, 1) && video.muted && !isRecentSlider) {
          const knownVol = videoVolumeSync.volume !== null ? videoVolumeSync.volume : lsVol;
          if (knownVol !== null && !videoVolumesEqual(knownVol, 1)) {
            if (videoVolumeSync.pendingNativePush && videoVolumeSync.volume !== null) {
              pushVolumeToNativeVideo(video, videoVolumeSync.volume);
            } else {
              videoVolumeSync.seenNativeVolume.set(video, elVol);
            }
            return;
          }
        }

        // Guard 2: If Likes recently updated volume and X's native player still holds a stale
        // in-memory cached volume from earlier in the SPA session, push our Likes volume onto the
        // native video unless the user genuinely moved X's volume slider / X persisted a new value.
        if (
          videoVolumeSync.pendingNativePush &&
          videoVolumeSync.volume !== null &&
          !videoVolumesEqual(elVol, videoVolumeSync.volume) &&
          !isRecentSlider
        ) {
          const expectedVol = videoVolumeSync.volume;
          const expectedVer = videoVolumeSync.likesVersion;
          // Check after a microtask so X's own slider handler gets a chance to write localStorage
          Promise.resolve().then(() => {
            if (!videoVolumeSync.pendingNativePush || videoVolumeSync.likesVersion !== expectedVer) {
              return;
            }
            const afterLs = readNativeStoredVideoVolume();
            const nativePersistedNew =
              afterLs !== null &&
              !videoVolumesEqual(afterLs, expectedVol) &&
              videoVolumesEqual(afterLs, elVol);
            if (nativePersistedNew || Date.now() - videoVolumeSync.lastNativeSliderInteractAt < 2500) {
              videoVolumeSync.seenNativeVolume.set(video, elVol);
              videoVolumeSync.volume = elVol;
              videoVolumeSync.pendingNativePush = false;
              videoVolumeSync.lastSource = 'native';
              writeNativeStoredVideoVolume(elVol, { fromNative: true });
              syncAllInlineLikesVideos(elVol, null);
            } else {
              pushVolumeToNativeVideo(video, expectedVol);
              writeNativeStoredVideoVolume(expectedVol, { fromNative: false });
            }
          });
          return;
        }

        // Mute-only toggle on native player (volume value unchanged):
        // Never let X native timeline's default muted=true state force Likes into muted mode.
        if (prevVol !== undefined && videoVolumesEqual(elVol, prevVol)) {
          if (now - videoVolumeSync.lastNativeInteractAt < 2500 && !video.muted && !isZeroVideoVolume(elVol)) {
            videoVolumeSync.sessionMuted = false;
            videoVolumeSync.userExplicitMute = false;
          }
          if (videoVolumeSync.volume === null) {
            videoVolumeSync.volume = elVol;
            syncAllInlineLikesVideos(elVol, null);
          }
          return;
        }

        if (elVol > MIN_AUDIBLE_VOLUME) videoVolumeSync.lastNonZeroVolume = elVol;
        if (now - videoVolumeSync.lastNativeInteractAt < 2500) {
          if (!video.muted && elVol > MIN_AUDIBLE_VOLUME) {
            videoVolumeSync.sessionMuted = false;
            videoVolumeSync.userExplicitMute = false;
          } else if (isZeroVideoVolume(elVol)) {
            videoVolumeSync.sessionMuted = true;
            videoVolumeSync.userExplicitMute = true;
          }
        }
        videoVolumeSync.seenNativeVolume.set(video, elVol);
        videoVolumeSync.volume = elVol;
        videoVolumeSync.pendingNativePush = false;
        videoVolumeSync.lastSource = 'native';
        writeNativeStoredVideoVolume(elVol, { fromNative: true });
        syncAllInlineLikesVideos(elVol, null);
      },
      true
    );

    // Cross-tab sync: unconditionally listen to localStorage 'storage' events for X's volume keys
    window.addEventListener('storage', (e) => {
      if (!e || (e.key !== NATIVE_VOLUME_KEY_LEGACY && e.key !== NATIVE_VOLUME_KEY_XWEB)) return;
      const nextVol = parseStoredVideoVolume(e.newValue);
      if (nextVol === null) return;
      if (videoVolumeSync.volume !== null && videoVolumesEqual(videoVolumeSync.volume, nextVol)) {
        return;
      }
      if (nextVol > MIN_AUDIBLE_VOLUME) {
        videoVolumeSync.lastNonZeroVolume = nextVol;
        if (!videoVolumeSync.userExplicitMute && videoVolumeSync.sessionMuted) {
          videoVolumeSync.sessionMuted = false;
          syncAllInlineLikesMuteState(false);
        }
      } else if (isZeroVideoVolume(nextVol)) {
        videoVolumeSync.sessionMuted = true;
        syncAllInlineLikesMuteState(true);
      }
      videoVolumeSync.volume = nextVol;
      videoVolumeSync.likesVersion++;
      videoVolumeSync.pendingNativePush = false;
      videoVolumeSync.lastSource = 'storage';
      const xwStore = findXWebVolumeStore();
      if (xwStore) {
        try {
          xwStore.setVolume(nextVol);
        } catch (_) {}
      }
      syncAllInlineLikesVideos(nextVol, null);
      syncMountedNativeVideos(nextVol);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        refreshVideoVolumeFromNativeStorage();
        scheduleInlineLikesPlaybackUpdate({ immediate: true });
      } else {
        pauseAllInlineLikesVideos({ keepManual: true, preserveUserPaused: true });
      }
    });
  }

  const INLINE_LIKES_MAX_ATTACHED_VIDEOS = 3;
  const INLINE_LIKES_AUTOPLAY_SETTLE_MS = 120;
  const INLINE_LIKES_KEEPALIVE_MARGIN = '550px 0px';
  const INLINE_LIKES_VISIBLE_THRESHOLDS = Object.freeze([0, 0.15, 0.35, 0.45, 0.6, 0.75, 0.9, 1]);

  const inlineLikesVideoMgr = {
    visObserver: null,
    keepAliveObserver: null,
    videos: new Set(),
    attached: new Set(),
    activeVideo: null,
    manualVideo: null,
    settleTimer: 0,
    rafId: 0,
    lastScrollAt: 0,
    listenersBound: false,
    onScrollOrResize: null,
    onFullscreenChange: null,
  };

  function getInlineLikesPlayerState(video) {
    if (!video || video.tagName !== 'VIDEO') return null;
    if (!video._xenhPlayer) {
      video._xenhPlayer = {
        src: String(video.getAttribute('data-xenh-video-src') || ''),
        isGif: video.getAttribute('data-xenh-gif') === '1',
        attached: Boolean(video.getAttribute('src')),
        savedTime: 0,
        pendingRestoreTime: 0,
        userPaused: false,
        autoMutedFallback: false,
        lastActiveAt: 0,
        visRatio: 0,
        isNear: false,
        playReqId: 0,
        durationSec: 0,
        wrap: null,
        syncUi: null,
      };
    }
    return video._xenhPlayer;
  }

  function getActiveFullscreenElement() {
    try {
      return (
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        null
      );
    } catch (_) {
      return null;
    }
  }

  function isVideoProtectedFromRelease(video) {
    if (!video) return false;
    try {
      const fsEl = getActiveFullscreenElement();
      if (fsEl && (fsEl === video || (typeof fsEl.contains === 'function' && fsEl.contains(video)))) {
        return true;
      }
      if (document.pictureInPictureElement && document.pictureInPictureElement === video) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function evictExcessInlineLikesVideos(protectedVideo) {
    while (inlineLikesVideoMgr.attached.size >= INLINE_LIKES_MAX_ATTACHED_VIDEOS) {
      let victim = null;
      let victimOffscreen = false;
      let victimTime = Infinity;
      for (const v of inlineLikesVideoMgr.attached) {
        if (!v || v === protectedVideo || (v === inlineLikesVideoMgr.activeVideo && !v.paused)) continue;
        if (isVideoProtectedFromRelease(v)) continue;
        const p = getInlineLikesPlayerState(v);
        const offscreen = !v.isConnected || !p || p.visRatio <= 0.1;
        const ts = p ? p.lastActiveAt || 0 : 0;
        if (!victim || (offscreen && !victimOffscreen) || (offscreen === victimOffscreen && ts < victimTime)) {
          victim = v;
          victimOffscreen = offscreen;
          victimTime = ts;
        }
      }
      if (!victim) break;
      unloadInlineLikesVideo(victim, { force: false });
    }
  }

  function attachInlineLikesVideo(video) {
    if (!video || !video.isConnected) return false;
    const p = getInlineLikesPlayerState(video);
    if (!p || !p.src) return false;
    p.lastActiveAt = Date.now();
    if (p.attached && video.getAttribute('src') === p.src) {
      inlineLikesVideoMgr.attached.add(video);
      return true;
    }
    evictExcessInlineLikesVideos(video);
    if (!p.isGif) {
      applySyncedVolumeToLikesVideo(video);
    }
    p.pendingRestoreTime = !p.isGif && p.savedTime > 0.5 ? p.savedTime : 0;
    try {
      video.preload = 'metadata';
      video.setAttribute('src', p.src);
      if (video.src !== p.src) video.src = p.src;
    } catch (_) {}
    p.attached = true;
    inlineLikesVideoMgr.attached.add(video);
    if (typeof p.syncUi === 'function') p.syncUi();
    return true;
  }

  function unloadInlineLikesVideo(video, { force = false } = {}) {
    if (!video) return false;
    const p = getInlineLikesPlayerState(video);
    if (!p) return false;
    if (!force && isVideoProtectedFromRelease(video)) return false;

    if (!p.isGif) {
      const ct = Number(video.currentTime);
      const dur = Number(video.duration);
      if (Number.isFinite(ct)) {
        if (ct <= 0.5 || (Number.isFinite(dur) && dur > 0 && dur - ct <= 1.5)) {
          p.savedTime = 0;
        } else {
          p.savedTime = ct;
        }
      }
    }

    p.playReqId++;
    try {
      if (!video.paused && typeof video.pause === 'function') {
        video.pause();
      }
    } catch (_) {}

    if (inlineLikesVideoMgr.activeVideo === video) inlineLikesVideoMgr.activeVideo = null;
    if (inlineLikesVideoMgr.manualVideo === video) inlineLikesVideoMgr.manualVideo = null;

    if (p.wrap) {
      p.wrap.classList.remove('is-playing', 'is-loading', 'is-ready');
    }
    if (typeof p.closeMenu === 'function') {
      try {
        p.closeMenu();
      } catch (_) {}
    }

    if (p.attached || video.hasAttribute('src')) {
      try {
        video.removeAttribute('src');
        video.preload = 'none';
        if (typeof video.load === 'function') video.load();
      } catch (_) {}
    }

    p.attached = false;
    p.pendingRestoreTime = 0;
    inlineLikesVideoMgr.attached.delete(video);
    if (typeof p.syncUi === 'function') p.syncUi();
    return true;
  }

  function pauseInlineLikesVideo(video, { byUser = false } = {}) {
    if (!video) return;
    const p = getInlineLikesPlayerState(video);
    if (!p) return;
    if (!byUser && isVideoProtectedFromRelease(video)) return;
    p.playReqId++;
    if (byUser) {
      p.userPaused = true;
      if (inlineLikesVideoMgr.manualVideo === video) {
        inlineLikesVideoMgr.manualVideo = null;
      }
    }
    if (p.wrap) {
      p.wrap.classList.remove('is-loading');
    }
    try {
      if (!video.paused && typeof video.pause === 'function') {
        video.pause();
      }
    } catch (_) {}
    if (inlineLikesVideoMgr.activeVideo === video) {
      inlineLikesVideoMgr.activeVideo = null;
    }
    if (typeof p.syncUi === 'function') p.syncUi();
  }

  function pauseAllInlineLikesVideos({ except = null, keepManual = false, preserveUserPaused = false } = {}) {
    for (const v of inlineLikesVideoMgr.videos) {
      if (!v || v === except) continue;
      if (!preserveUserPaused && !keepManual && inlineLikesVideoMgr.manualVideo === v) {
        inlineLikesVideoMgr.manualVideo = null;
      }
      const p = v._xenhPlayer;
      const isLoading = Boolean(p && p.wrap && p.wrap.classList.contains('is-loading'));
      if (!v.paused || isLoading) {
        pauseInlineLikesVideo(v, { byUser: false });
      }
    }
  }

  let autoMutedUnlockHandler = null;

  function clearAutoMutedFallbackUnlock() {
    if (!autoMutedUnlockHandler) return;
    document.removeEventListener('pointerdown', autoMutedUnlockHandler, true);
    document.removeEventListener('keydown', autoMutedUnlockHandler, true);
    autoMutedUnlockHandler = null;
  }

  function armAutoMutedFallbackUnlock() {
    if (autoMutedUnlockHandler) return;
    autoMutedUnlockHandler = (e) => {
      const target = e && e.target;
      if (
        target &&
        target.closest &&
        target.closest('.xenh-plikes-vmute-btn, .xenh-plikes-vvol-pill')
      ) {
        clearAutoMutedFallbackUnlock();
        return;
      }
      clearAutoMutedFallbackUnlock();
      const active = inlineLikesVideoMgr.activeVideo;
      if (!active || !active.isConnected || isGifVideoElement(active)) return;
      const p = active._xenhPlayer;
      if (!p || !p.autoMutedFallback) return;
      if (videoVolumeSync.userExplicitMute || isZeroVideoVolume(active.volume)) return;
      p.autoMutedFallback = false;
      p.justUnmutedFromFallbackAt = Date.now();
      videoVolumeSync.sessionMuted = false;
      try {
        active.muted = false;
      } catch (_) {}
      if (typeof active._xenhSyncVolumeUi === 'function') {
        try {
          active._xenhSyncVolumeUi();
        } catch (_) {}
      }
    };
    document.addEventListener('pointerdown', autoMutedUnlockHandler, true);
    document.addEventListener('keydown', autoMutedUnlockHandler, true);
  }

  function playInlineLikesVideo(video, { manual = false } = {}) {
    if (!video || !video.isConnected) return;
    const p = getInlineLikesPlayerState(video);
    if (!p || !p.src) return;
    if (!attachInlineLikesVideo(video)) return;

    pauseAllInlineLikesVideos({ except: video, keepManual: false });
    p.lastActiveAt = Date.now();
    if (manual) {
      p.userPaused = false;
      inlineLikesVideoMgr.manualVideo = video;
    }

    if (p.isGif) {
      video.muted = true;
    } else {
      applySyncedVolumeToLikesVideo(video);
      if (manual) {
        if (!state.config.profileLikesAutoplayVideos && !videoVolumeSync.userExplicitMute) {
          video.muted = false;
          videoVolumeSync.sessionMuted = false;
        } else if (p.autoMutedFallback && !videoVolumeSync.userExplicitMute) {
          video.muted = false;
          p.autoMutedFallback = false;
          videoVolumeSync.sessionMuted = false;
        } else {
          video.muted = Boolean(videoVolumeSync.sessionMuted);
        }
      } else {
        video.muted = Boolean(videoVolumeSync.sessionMuted);
      }
      if (!video.muted && isZeroVideoVolume(video.volume)) {
        video.muted = true;
      }
    }

    inlineLikesVideoMgr.activeVideo = video;
    if (p.wrap && Number(video.readyState || 0) < 3) {
      p.wrap.classList.add('is-loading');
    }
    if (typeof p.syncUi === 'function') p.syncUi();

    const reqId = ++p.playReqId;
    try {
      const pr = typeof video.play === 'function' ? video.play() : null;
      if (pr && typeof pr.then === 'function') {
        pr.then(
          () => {
            if (reqId !== p.playReqId || !video.isConnected || !p.attached) return;
            if (p.wrap) p.wrap.classList.remove('is-loading');
            if (typeof p.syncUi === 'function') p.syncUi();
          },
          (err) => {
            if (reqId !== p.playReqId || !video.isConnected || !p.attached) return;
            const errName = String((err && err.name) || '');
            const errMsg = String((err && err.message) || err || '');
            if (
              !p.isGif &&
              !video.muted &&
              (errName === 'NotAllowedError' || /notallowed|gesture|interact/i.test(errMsg))
            ) {
              video.muted = true;
              p.autoMutedFallback = true;
              armAutoMutedFallbackUnlock();
              if (typeof p.syncUi === 'function') p.syncUi();
              try {
                const retryPr = typeof video.play === 'function' ? video.play() : null;
                if (retryPr && typeof retryPr.then === 'function') {
                  retryPr.then(
                    () => {
                      if (reqId !== p.playReqId || !video.isConnected || !p.attached) return;
                      if (p.wrap) p.wrap.classList.remove('is-loading');
                      if (typeof p.syncUi === 'function') p.syncUi();
                    },
                    () => {
                      if (reqId !== p.playReqId) return;
                      if (p.wrap) p.wrap.classList.remove('is-loading');
                      if (inlineLikesVideoMgr.activeVideo === video) inlineLikesVideoMgr.activeVideo = null;
                      if (typeof p.syncUi === 'function') p.syncUi();
                    }
                  );
                } else {
                  if (p.wrap) p.wrap.classList.remove('is-loading');
                  if (typeof p.syncUi === 'function') p.syncUi();
                }
              } catch (_) {
                if (p.wrap) p.wrap.classList.remove('is-loading');
                if (inlineLikesVideoMgr.activeVideo === video) inlineLikesVideoMgr.activeVideo = null;
              }
              return;
            }
            if (p.wrap) p.wrap.classList.remove('is-loading');
            if (inlineLikesVideoMgr.activeVideo === video) inlineLikesVideoMgr.activeVideo = null;
            if (typeof p.syncUi === 'function') p.syncUi();
          }
        );
      } else {
        if (p.wrap) p.wrap.classList.remove('is-loading');
        if (typeof p.syncUi === 'function') p.syncUi();
      }
    } catch (_) {
      if (p.wrap) p.wrap.classList.remove('is-loading');
      if (inlineLikesVideoMgr.activeVideo === video) inlineLikesVideoMgr.activeVideo = null;
      if (typeof p.syncUi === 'function') p.syncUi();
    }
  }

  function computeInlineLikesVideoViewportScore(video) {
    const p = getInlineLikesPlayerState(video);
    const target = (p && p.wrap) || video;
    if (!target || typeof target.getBoundingClientRect !== 'function') {
      return { eligible: false, ratio: 0, score: -1 };
    }
    const rect = target.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement?.clientHeight || 900;
    const vw = window.innerWidth || document.documentElement?.clientWidth || 1280;
    if (!rect || rect.height <= 0 || rect.width <= 0) {
      return { eligible: false, ratio: 0, score: -1 };
    }
    const visTop = Math.max(0, rect.top);
    const visBottom = Math.min(vh, rect.bottom);
    const visH = Math.max(0, visBottom - visTop);
    const visLeft = Math.max(0, rect.left);
    const visRight = Math.min(vw, rect.right);
    const visW = Math.max(0, visRight - visLeft);
    if (visH <= 0 || visW <= 0) {
      return { eligible: false, ratio: 0, score: -1 };
    }
    const ratio = (visH * visW) / (rect.height * rect.width);
    const viewportCoverage = visH / Math.max(1, vh);
    const eligible = ratio >= 0.45 || (rect.height > vh * 0.7 && viewportCoverage >= 0.38);
    const centerY = (rect.top + rect.bottom) / 2;
    const targetY = vh * 0.46;
    const distNorm = Math.min(1, Math.abs(centerY - targetY) / Math.max(1, vh * 0.65));
    const hysteresis = video === inlineLikesVideoMgr.activeVideo ? 0.14 : 0;
    const manualBonus = video === inlineLikesVideoMgr.manualVideo ? 0.25 : 0;
    const score = ratio * 0.65 + (1 - distNorm) * 0.35 + hysteresis + manualBonus;
    return { eligible, ratio, score };
  }

  function evaluateInlineLikesPlayback({ allowAutoplayStart = true } = {}) {
    // Prune disconnected video elements
    for (const v of Array.from(inlineLikesVideoMgr.videos)) {
      if (!v || !v.isConnected) {
        unloadInlineLikesVideo(v, { force: true });
        inlineLikesVideoMgr.videos.delete(v);
      }
    }
    if (inlineLikesVideoMgr.videos.size === 0) return;

    const blocked =
      document.visibilityState === 'hidden' ||
      Boolean(document.getElementById('xenh-likes-img-lightbox')) ||
      !isInlineLikesViewRequested();
    if (blocked) {
      pauseAllInlineLikesVideos({ keepManual: true, preserveUserPaused: true });
      return;
    }

    // Never interfere with a video currently in Fullscreen or Picture-in-Picture
    for (const v of inlineLikesVideoMgr.videos) {
      if (isVideoProtectedFromRelease(v)) {
        pauseAllInlineLikesVideos({ except: v, keepManual: true });
        return;
      }
    }

    let bestVideo = null;
    let bestScore = -1;
    const toPause = [];
    const hasKeepAliveObs = Boolean(inlineLikesVideoMgr.keepAliveObserver);

    // Phase 1 (Batch READ): measure only near-viewport / active / playing videos to eliminate
    // O(N) scans and Read->Write->Read layout thrashing during scroll.
    for (const v of inlineLikesVideoMgr.videos) {
      const p = getInlineLikesPlayerState(v);
      if (!p || !p.src) continue;
      const isActiveOrPlaying =
        v === inlineLikesVideoMgr.activeVideo ||
        v === inlineLikesVideoMgr.manualVideo ||
        !v.paused ||
        Boolean(p.wrap && p.wrap.classList.contains('is-loading'));
      if (hasKeepAliveObs && !p.isNear && !isActiveOrPlaying) {
        if (p.visRatio > 0) p.visRatio = 0;
        continue;
      }
      const metrics = computeInlineLikesVideoViewportScore(v);
      p.visRatio = metrics.ratio;
      if (metrics.ratio <= 0.01) {
        p.userPaused = false;
        if (inlineLikesVideoMgr.manualVideo === v) {
          inlineLikesVideoMgr.manualVideo = null;
        }
      }
      if (!metrics.eligible) {
        if (!v.paused || (p.wrap && p.wrap.classList.contains('is-loading'))) {
          toPause.push(v);
        }
        continue;
      }
      if (metrics.score > bestScore) {
        bestScore = metrics.score;
        bestVideo = v;
      }
    }

    // Phase 2 (Batch WRITE): apply pauses/playback after all layout reads are complete
    for (let i = 0; i < toPause.length; i++) {
      pauseInlineLikesVideo(toPause[i], { byUser: false });
    }

    if (!state.config.profileLikesAutoplayVideos) {
      if (inlineLikesVideoMgr.manualVideo) {
        pauseAllInlineLikesVideos({ except: inlineLikesVideoMgr.manualVideo, keepManual: true });
      }
      return;
    }

    if (!allowAutoplayStart) return;

    if (!bestVideo) {
      pauseAllInlineLikesVideos({ keepManual: false });
      return;
    }

    pauseAllInlineLikesVideos({ except: bestVideo, keepManual: true });
    const bestState = getInlineLikesPlayerState(bestVideo);
    if (bestState && bestState.userPaused) {
      return;
    }
    if (bestVideo.paused) {
      playInlineLikesVideo(bestVideo, { manual: false });
    }
  }

  function scheduleInlineLikesPlaybackUpdate({ immediate = false } = {}) {
    if (inlineLikesVideoMgr.videos.size === 0) return;

    if (immediate) {
      if (inlineLikesVideoMgr.settleTimer) {
        clearTimeout(inlineLikesVideoMgr.settleTimer);
        inlineLikesVideoMgr.settleTimer = 0;
      }
      if (!inlineLikesVideoMgr.rafId) {
        inlineLikesVideoMgr.rafId = requestAnimationFrame(() => {
          inlineLikesVideoMgr.rafId = 0;
          evaluateInlineLikesPlayback({ allowAutoplayStart: true });
        });
      }
      return;
    }

    // Immediate rAF pass for 0ms scroll-out pauses (never linger audio when scrolling away)
    if (!inlineLikesVideoMgr.rafId) {
      inlineLikesVideoMgr.rafId = requestAnimationFrame(() => {
        inlineLikesVideoMgr.rafId = 0;
        evaluateInlineLikesPlayback({ allowAutoplayStart: false });
      });
    }

    // Debounced autoplay start so fast flick-scrolling skips intermediate videos (0 wasted traffic!)
    if (inlineLikesVideoMgr.settleTimer) {
      clearTimeout(inlineLikesVideoMgr.settleTimer);
    }
    inlineLikesVideoMgr.settleTimer = setTimeout(() => {
      inlineLikesVideoMgr.settleTimer = 0;
      evaluateInlineLikesPlayback({ allowAutoplayStart: true });
    }, INLINE_LIKES_AUTOPLAY_SETTLE_MS);
  }

  function ensureInlineLikesVideoObserver() {
    if (!inlineLikesVideoMgr.listenersBound) {
      inlineLikesVideoMgr.listenersBound = true;
      inlineLikesVideoMgr.onScrollOrResize = () => {
        if (inlineLikesVideoMgr.videos.size === 0) return;
        inlineLikesVideoMgr.lastScrollAt = Date.now();
        scheduleInlineLikesPlaybackUpdate({ immediate: false });
      };
      inlineLikesVideoMgr.onFullscreenChange = () => {
        const fsEl = getActiveFullscreenElement();
        for (const v of inlineLikesVideoMgr.videos) {
          const p = v && v._xenhPlayer;
          if (!p) continue;
          const isFs = Boolean(
            fsEl &&
              (fsEl === p.wrap ||
                fsEl === v ||
                (typeof fsEl.contains === 'function' && fsEl.contains(v)))
          );
          if (typeof p.onFullscreenStateChange === 'function') {
            try {
              p.onFullscreenStateChange(isFs);
            } catch (_) {}
          } else if (typeof p.syncUi === 'function') {
            p.syncUi();
          }
        }
        // Enter fullscreen: pause background videos immediately; Exit fullscreen: debounce so scroll restores first
        scheduleInlineLikesPlaybackUpdate({ immediate: Boolean(fsEl) });
      };
      window.addEventListener('scroll', inlineLikesVideoMgr.onScrollOrResize, { passive: true });
      window.addEventListener('resize', inlineLikesVideoMgr.onScrollOrResize, { passive: true });
      document.addEventListener('fullscreenchange', inlineLikesVideoMgr.onFullscreenChange);
      document.addEventListener('webkitfullscreenchange', inlineLikesVideoMgr.onFullscreenChange);
      document.addEventListener('mozfullscreenchange', inlineLikesVideoMgr.onFullscreenChange);
    }

    if (typeof IntersectionObserver !== 'function') {
      return null;
    }

    if (!inlineLikesVideoMgr.visObserver) {
      inlineLikesVideoMgr.visObserver = new IntersectionObserver(
        (entries) => {
          let sawExit = false;
          for (const entry of entries) {
            const video = entry.target;
            const p = getInlineLikesPlayerState(video);
            if (!p) continue;
            p.visRatio = Number(entry.intersectionRatio) || 0;
            if (!entry.isIntersecting || p.visRatio <= 0.01) {
              p.userPaused = false;
              if (inlineLikesVideoMgr.manualVideo === video) {
                inlineLikesVideoMgr.manualVideo = null;
              }
              if (!video.paused) {
                pauseInlineLikesVideo(video, { byUser: false });
                sawExit = true;
              }
            }
          }
          const recentlyScrolled = Date.now() - inlineLikesVideoMgr.lastScrollAt < 180;
          scheduleInlineLikesPlaybackUpdate({ immediate: !recentlyScrolled && !sawExit });
        },
        { rootMargin: '0px', threshold: INLINE_LIKES_VISIBLE_THRESHOLDS }
      );
      inlineLikesVideoObserver = inlineLikesVideoMgr.visObserver;
    }

    if (!inlineLikesVideoMgr.keepAliveObserver) {
      inlineLikesVideoMgr.keepAliveObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const video = entry.target;
            const p = getInlineLikesPlayerState(video);
            if (!p) continue;
            p.isNear = Boolean(entry.isIntersecting);
            if (!entry.isIntersecting) {
              p.userPaused = false;
              if (p.attached) {
                unloadInlineLikesVideo(video, { force: false });
              }
            }
          }
        },
        { rootMargin: INLINE_LIKES_KEEPALIVE_MARGIN }
      );
    }

    return inlineLikesVideoMgr.visObserver;
  }

  function registerInlineLikesVideo(video) {
    if (!video || video.tagName !== 'VIDEO') return;
    getInlineLikesPlayerState(video);
    ensureInlineLikesVideoObserver();
    inlineLikesVideoMgr.videos.add(video);
    if (inlineLikesVideoMgr.visObserver) {
      try {
        inlineLikesVideoMgr.visObserver.observe(video);
      } catch (_) {}
    }
    if (inlineLikesVideoMgr.keepAliveObserver) {
      try {
        inlineLikesVideoMgr.keepAliveObserver.observe(video);
      } catch (_) {}
    }
  }

  function unloadInlineLikesVideosIn(container) {
    if (!container || typeof container.querySelectorAll !== 'function') return;
    const vids = container.querySelectorAll('video.xenh-plikes-video');
    for (const v of vids) {
      if (inlineLikesVideoMgr.visObserver) {
        try {
          inlineLikesVideoMgr.visObserver.unobserve(v);
        } catch (_) {}
      }
      if (inlineLikesVideoMgr.keepAliveObserver) {
        try {
          inlineLikesVideoMgr.keepAliveObserver.unobserve(v);
        } catch (_) {}
      }
      unloadInlineLikesVideo(v, { force: true });
      inlineLikesVideoMgr.videos.delete(v);
    }
  }

  function isInlineLikesViewRequested() {
    try {
      const search = location.search || '';
      if (!search || !search.includes(`${PROFILE_LIKES_QUERY_PARAM}=`)) return false;
      return new URLSearchParams(search).get(PROFILE_LIKES_QUERY_PARAM) === PROFILE_LIKES_QUERY_VALUE;
    } catch (_) {
      return false;
    }
  }

  function buildUrlWithInlineLikes(enable) {
    try {
      const u = new URL(location.href);
      if (enable) u.searchParams.set(PROFILE_LIKES_QUERY_PARAM, PROFILE_LIKES_QUERY_VALUE);
      else u.searchParams.delete(PROFILE_LIKES_QUERY_PARAM);
      return `${u.pathname}${u.search}${u.hash}`;
    } catch (_) {
      return location.pathname || '/';
    }
  }

  function setQuietHistoryUrl(nextUrl, mode = 'push') {
    const fn = mode === 'replace' ? 'replaceState' : 'pushState';
    let applied = false;
    try {
      const targetWin = rawWin && rawWin.history ? rawWin : window;
      if (typeof targetWin.history[fn] === 'function') {
        try {
          targetWin.history[fn](targetWin.history.state, '', nextUrl);
          applied = true;
        } catch (_) {
          try {
            targetWin.history[fn](null, '', nextUrl);
            applied = true;
          } catch (__) {}
        }
      }
    } catch (_) {}
    if (!applied) {
      try {
        if (window.history && typeof window.history[fn] === 'function') {
          window.history[fn](null, '', nextUrl);
        }
      } catch (_) {}
    }
    try {
      lastHref = location.href;
    } catch (_) {}
  }

  function resetInlineLikesState() {
    const il = state.inlineLikes;
    il.accountUid = '';
    il.handle = '';
    il.items = [];
    il.seenIds = new Set();
    il.bottomCursor = '';
    il.loading = false;
    il.reachedEnd = false;
    il.error = '';
    il.errorKind = '';
    il.loadedAt = 0;
    il.lastAttemptAt = 0;
    il.rateLimitedUntil = 0;
    il.savedScrollY = 0;
    il.needsScrollRestore = false;
    il.generation = (il.generation || 0) + 1;
  }

  function disconnectInlineLikesObserver() {
    if (inlineLikesSentinelObserver) {
      try {
        inlineLikesSentinelObserver.disconnect();
      } catch (_) {}
      inlineLikesSentinelObserver = null;
    }
  }

  function disconnectInlineLikesVideoObserver() {
    clearAutoMutedFallbackUnlock();
    if (inlineLikesVideoMgr.settleTimer) {
      clearTimeout(inlineLikesVideoMgr.settleTimer);
      inlineLikesVideoMgr.settleTimer = 0;
    }
    if (inlineLikesVideoMgr.rafId) {
      try {
        cancelAnimationFrame(inlineLikesVideoMgr.rafId);
      } catch (_) {}
      inlineLikesVideoMgr.rafId = 0;
    }
    if (inlineLikesVideoMgr.listenersBound) {
      inlineLikesVideoMgr.listenersBound = false;
      if (inlineLikesVideoMgr.onScrollOrResize) {
        window.removeEventListener('scroll', inlineLikesVideoMgr.onScrollOrResize, { passive: true });
        window.removeEventListener('resize', inlineLikesVideoMgr.onScrollOrResize, { passive: true });
        inlineLikesVideoMgr.onScrollOrResize = null;
      }
      if (inlineLikesVideoMgr.onFullscreenChange) {
        document.removeEventListener('fullscreenchange', inlineLikesVideoMgr.onFullscreenChange);
        document.removeEventListener('webkitfullscreenchange', inlineLikesVideoMgr.onFullscreenChange);
        document.removeEventListener('mozfullscreenchange', inlineLikesVideoMgr.onFullscreenChange);
        inlineLikesVideoMgr.onFullscreenChange = null;
      }
    }
    for (const v of Array.from(inlineLikesVideoMgr.videos)) {
      unloadInlineLikesVideo(v, { force: true });
    }
    inlineLikesVideoMgr.videos.clear();
    inlineLikesVideoMgr.attached.clear();
    inlineLikesVideoMgr.activeVideo = null;
    inlineLikesVideoMgr.manualVideo = null;
    if (inlineLikesVideoMgr.visObserver) {
      try {
        inlineLikesVideoMgr.visObserver.disconnect();
      } catch (_) {}
      inlineLikesVideoMgr.visObserver = null;
    }
    if (inlineLikesVideoMgr.keepAliveObserver) {
      try {
        inlineLikesVideoMgr.keepAliveObserver.disconnect();
      } catch (_) {}
      inlineLikesVideoMgr.keepAliveObserver = null;
    }
    inlineLikesVideoObserver = null;
  }

  function closeInlineLikesImageLightbox() {
    const existing = document.getElementById('xenh-likes-img-lightbox');
    if (existing) {
      if (typeof existing._xenhCleanup === 'function') {
        existing._xenhCleanup();
      } else {
        existing.remove();
      }
    }
  }

  let lastLikesWebpackRescanAt = 0;

  function scanWebpackForLikesQueryIds(forceRescan = false) {
    try {
      const chunks = rawWin && rawWin.webpackChunk_twitter_responsive_web;
      if (!chunks || typeof chunks.length !== 'number' || chunks.length === 0) return;
      if (forceRescan && Date.now() - lastLikesWebpackRescanAt < 5000) return;
      const startIdx = forceRescan ? 0 : state.webpackLikesScannedCount || 0;
      if (!forceRescan && startIdx >= chunks.length) return;
      if (forceRescan) lastLikesWebpackRescanAt = Date.now();

      const targetOps = new Set([
        'Likes',
        'FavoriteTweet',
        'UnfavoriteTweet',
        'CreateBookmark',
        'DeleteBookmark',
      ]);
      const opRe =
        /operationName\s*:\s*["'](Likes|FavoriteTweet|UnfavoriteTweet|CreateBookmark|DeleteBookmark)["']/g;

      let scannedThrough = startIdx;
      for (let i = startIdx; i < chunks.length; i++) {
        scannedThrough = i + 1;
        const chunk = chunks[i];
        const mods = chunk && chunk[1];
        if (!mods || typeof mods !== 'object') continue;
        const modIds = getPageObjectKeys(mods);
        for (let j = 0; j < modIds.length; j++) {
          try {
            const fn = mods[modIds[j]];
            if (typeof fn !== 'function' || fn.length < 1 || fn.length > 3) continue;
            const src = getPageFunctionSource(fn);
            if (!src || src.length > 25_000 || !src.includes('queryId') || !src.includes('operationName')) {
              continue;
            }
            opRe.lastIndex = 0;
            let opMatch;
            while ((opMatch = opRe.exec(src)) !== null) {
              const opName = opMatch[1];
              if (!targetOps.has(opName)) continue;
              const winStart = Math.max(0, opMatch.index - 220);
              const winEnd = Math.min(src.length, opMatch.index + 2400);
              const snippet = src.slice(winStart, winEnd);
              const qidMatch = snippet.match(/queryId\s*:\s*["']([A-Za-z0-9_-]+)["']/);
              if (qidMatch && qidMatch[1]) {
                state.likesActionQueryIds[opName] = qidMatch[1];
              }
              const fsMatch = snippet.match(/featureSwitches\s*:\s*\[([^\]]*)\]/);
              const switches = [];
              if (fsMatch && fsMatch[1]) {
                const re = /["']([^"']+)["']/g;
                let sm;
                while ((sm = re.exec(fsMatch[1]))) switches.push(sm[1]);
              }
              const ftMatch = snippet.match(/fieldToggles\s*:\s*\[([^\]]*)\]/);
              const toggles = [];
              if (ftMatch && ftMatch[1]) {
                const re2 = /["']([^"']+)["']/g;
                let tm;
                while ((tm = re2.exec(ftMatch[1]))) toggles.push(tm[1]);
              }
              if (switches.length > 0 || toggles.length > 0) {
                state.likesQueryMeta[opName] = { featureSwitches: switches, fieldToggles: toggles };
              }
            }
          } catch (_) {}
        }
      }
      state.webpackLikesScannedCount = Math.max(state.webpackLikesScannedCount || 0, scannedThrough);
    } catch (_) {}
  }

  function resolveLikesQueryId(opName) {
    scanWebpackForLikesQueryIds(false);
    if (state.likesActionQueryIds[opName]) return state.likesActionQueryIds[opName];
    if (opName === 'Likes' && state.likesGqlCache && state.likesGqlCache.queryId) {
      return state.likesGqlCache.queryId;
    }
    return DEFAULT_LIKES_GQL_IDS[opName] || '';
  }

  function buildLikesTimelineFeaturesJson() {
    let base = {};
    const cachedFeats = state.likesGqlCache && state.likesGqlCache.features;
    const rawFeats = cachedFeats || state.capturedTimelineFeatures;
    if (rawFeats) {
      try {
        const parsed = JSON.parse(rawFeats);
        if (parsed && typeof parsed === 'object') base = { ...parsed };
      } catch (_) {}
    }
    const metaSwitches = state.likesQueryMeta.Likes?.featureSwitches;
    const keys =
      Array.isArray(metaSwitches) && metaSwitches.length > 0
        ? metaSwitches
        : Object.keys(DEFAULT_MEDIA_TIMELINE_FEATURES);
    if (Object.keys(base).length === 0) {
      for (const k of keys) {
        const liveVal = readInitialFeatureSwitchBool(k);
        base[k] =
          typeof liveVal === 'boolean'
            ? liveVal
            : Boolean(DEFAULT_MEDIA_TIMELINE_FEATURES[k]);
      }
    } else if (Array.isArray(metaSwitches)) {
      for (const k of metaSwitches) {
        if (!(k in base)) {
          const liveVal = readInitialFeatureSwitchBool(k);
          base[k] =
            typeof liveVal === 'boolean'
              ? liveVal
              : Boolean(DEFAULT_MEDIA_TIMELINE_FEATURES[k]);
        }
      }
    }
    return JSON.stringify(base);
  }

  function buildLikesTimelineFieldTogglesJson() {
    if (state.likesGqlCache && state.likesGqlCache.fieldToggles) {
      return state.likesGqlCache.fieldToggles;
    }
    if (state.capturedTimelineFieldToggles) {
      return state.capturedTimelineFieldToggles;
    }
    const metaToggles = state.likesQueryMeta.Likes?.fieldToggles;
    if (Array.isArray(metaToggles) && metaToggles.length > 0) {
      const obj = {};
      for (const k of metaToggles) obj[k] = false;
      return JSON.stringify(obj);
    }
    return JSON.stringify({ withArticlePlainText: false });
  }

  const BASIC_HTML_ENTITY_MAP = Object.freeze({
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    '#39': "'",
    '#x27': "'",
  });

  function decodeBasicHtmlEntities(str) {
    if (!str || typeof str !== 'string') return '';
    if (!str.includes('&')) return str;
    return str.replace(/&(amp|lt|gt|quot|#39|#x27);/gi, (full, key) => {
      const k = key.toLowerCase();
      return Object.prototype.hasOwnProperty.call(BASIC_HTML_ENTITY_MAP, k)
        ? BASIC_HTML_ENTITY_MAP[k]
        : full;
    });
  }

  function formatCompactNumber(num) {
    const n = Number(num);
    if (!Number.isFinite(n) || n <= 0) return '';
    const loc = getActiveLocale();
    if (loc === 'zh-CN') {
      if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1).replace(/\.0$/, '')}亿`;
      if (n >= 10_000) return `${(n / 10_000).toFixed(1).replace(/\.0$/, '')}万`;
      return String(n);
    }
    if (loc === 'zh-TW') {
      if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1).replace(/\.0$/, '')}億`;
      if (n >= 10_000) return `${(n / 10_000).toFixed(1).replace(/\.0$/, '')}萬`;
      return String(n);
    }
    if (loc === 'ja') {
      if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1).replace(/\.0$/, '')}億`;
      if (n >= 10_000) return `${(n / 10_000).toFixed(1).replace(/\.0$/, '')}万`;
      return String(n);
    }
    if (loc === 'ko') {
      if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1).replace(/\.0$/, '')}억`;
      if (n >= 10_000) return `${(n / 10_000).toFixed(1).replace(/\.0$/, '')}만`;
      return String(n);
    }
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return String(n);
  }

  function formatTweetRelativeTime(createdAtStr) {
    if (!createdAtStr) return { shortText: '', fullText: '' };
    const d = new Date(createdAtStr);
    if (Number.isNaN(d.getTime())) return { shortText: '', fullText: '' };
    const now = Date.now();
    const diffSec = Math.floor((now - d.getTime()) / 1000);
    const pad2 = (x) => String(x).padStart(2, '0');
    const fullText = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    const loc = getActiveLocale();
    if (diffSec < 60) {
      const s = Math.max(1, diffSec);
      if (loc === 'zh-CN' || loc === 'zh-TW' || loc === 'ja') return { shortText: `${s}秒`, fullText };
      if (loc === 'ko') return { shortText: `${s}초`, fullText };
      return { shortText: `${s}s`, fullText };
    }
    if (diffSec < 3600) {
      const m = Math.floor(diffSec / 60);
      if (loc === 'zh-CN') return { shortText: `${m}分钟`, fullText };
      if (loc === 'zh-TW') return { shortText: `${m}分鐘`, fullText };
      if (loc === 'ja') return { shortText: `${m}分`, fullText };
      if (loc === 'ko') return { shortText: `${m}분`, fullText };
      return { shortText: `${m}m`, fullText };
    }
    if (diffSec < 86400) {
      const h = Math.floor(diffSec / 3600);
      if (loc === 'zh-CN') return { shortText: `${h}小时`, fullText };
      if (loc === 'zh-TW') return { shortText: `${h}小時`, fullText };
      if (loc === 'ja') return { shortText: `${h}時間`, fullText };
      if (loc === 'ko') return { shortText: `${h}시간`, fullText };
      return { shortText: `${h}h`, fullText };
    }
    const curYear = new Date(now).getFullYear();
    const sameYear = d.getFullYear() === curYear;
    if (loc === 'zh-CN' || loc === 'zh-TW' || loc === 'ja') {
      return {
        shortText: sameYear
          ? `${d.getMonth() + 1}月${d.getDate()}日`
          : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`,
        fullText,
      };
    }
    if (loc === 'ko') {
      return {
        shortText: sameYear
          ? `${d.getMonth() + 1}월 ${d.getDate()}일`
          : `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`,
        fullText,
      };
    }
    try {
      const fmtOpts = sameYear
        ? { month: 'short', day: 'numeric' }
        : { year: 'numeric', month: 'short', day: 'numeric' };
      return { shortText: d.toLocaleDateString(loc, fmtOpts), fullText };
    } catch (_) {
      return {
        shortText: sameYear
          ? `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
          : `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`,
        fullText,
      };
    }
  }

  function unwrapTweetResultObj(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.__typename === 'TweetWithVisibilityResults' && raw.tweet) return raw.tweet;
    if (raw.__typename === 'TweetTombstone' || raw.__typename === 'TweetUnavailable') return null;
    return raw;
  }

  function unwrapUserResultObj(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.__typename === 'UserWithVisibilityResults' && raw.user) return raw.user;
    if (raw.__typename && raw.__typename !== 'User') return null;
    return raw;
  }

  function extractTweetMediaList(legacy) {
    const rawList =
      (legacy && legacy.extended_entities && Array.isArray(legacy.extended_entities.media)
        ? legacy.extended_entities.media
        : null) ||
      (legacy && legacy.entities && Array.isArray(legacy.entities.media)
        ? legacy.entities.media
        : []);
    const out = [];
    for (const m of rawList) {
      if (!m || typeof m !== 'object') continue;
      const type = String(m.type || 'photo');
      const baseUrl = String(m.media_url_https || m.media_url || '');
      const origW = Number(m.original_info?.width || m.sizes?.large?.w || 0);
      const origH = Number(m.original_info?.height || m.sizes?.large?.h || 0);
      let focusPos = '';
      try {
        const rect = Array.isArray(m.original_info?.focus_rects) && m.original_info.focus_rects[0];
        if (rect && origW > 0 && origH > 0) {
          const cx = Math.max(0, Math.min(100, Math.round(((Number(rect.x) + Number(rect.w) / 2) / origW) * 100)));
          const cy = Math.max(0, Math.min(100, Math.round(((Number(rect.y) + Number(rect.h) / 2) / origH) * 100)));
          focusPos = `${cx}% ${cy}%`;
        }
      } catch (_) {}
      if (type === 'photo') {
        if (!baseUrl) continue;
        const mediumUrl = upgradeTwitterImageUrl(baseUrl, 'medium') || baseUrl;
        const displayUrl = upgradeTwitterImageUrl(baseUrl, 'large') || baseUrl;
        const origUrl = upgradeTwitterImageUrl(baseUrl, 'orig') || baseUrl;
        const extM = origUrl.match(/\/[^/?#]+\.([a-z0-9]+)(?:\?|$)/i);
        const fmtM = origUrl.match(/[?&]format=([a-z0-9]+)/i);
        const rawExt = (fmtM && fmtM[1]) || (extM && extM[1]) || 'jpg';
        const cleanExt = ALLOWED_IMG_EXTS.has(rawExt.toLowerCase())
          ? rawExt.toLowerCase() === 'jpeg'
            ? 'jpg'
            : rawExt.toLowerCase()
          : 'jpg';
        out.push({
          type: 'photo',
          poster: mediumUrl,
          displayUrl,
          origUrl,
          width: origW,
          height: origH,
          focusPos,
          ext: cleanExt,
          alt: String(m.ext_alt_text || ''),
        });
      } else if (type === 'video' || type === 'animated_gif') {
        const variants = Array.isArray(m.video_info && m.video_info.variants)
          ? m.video_info.variants
          : [];
        const mp4s = variants
          .filter((v) => v && v.url && /mp4/i.test(String(v.content_type || '')))
          .sort((a, b) => (Number(b.bitrate) || 0) - (Number(a.bitrate) || 0));
        const bestMp4 = mp4s[0] ? String(mp4s[0].url) : '';
        let balancedMp4 = bestMp4;
        if (mp4s.length > 1) {
          const mid = mp4s.find((v) => {
            const br = Number(v.bitrate) || 0;
            return br > 0 && br <= 1_100_000;
          });
          balancedMp4 = String((mid || mp4s[Math.min(1, mp4s.length - 1)]).url || bestMp4);
        }
        if (!bestMp4 && !baseUrl) continue;
        const ar = Array.isArray(m.video_info && m.video_info.aspect_ratio)
          ? m.video_info.aspect_ratio
          : null;
        // If only HLS (.m3u8) exists with no MP4 variant, render as poster photo instead of a broken
        // video player that would save a JPEG poster with a `.mp4` extension.
        if (!bestMp4) {
          const posterUrl = upgradeTwitterImageUrl(baseUrl, 'large') || baseUrl;
          out.push({
            type: 'photo',
            poster: upgradeTwitterImageUrl(baseUrl, 'medium') || baseUrl,
            displayUrl: posterUrl,
            origUrl: upgradeTwitterImageUrl(baseUrl, 'orig') || baseUrl,
            width: origW || (ar ? Number(ar[0]) || 0 : 0),
            height: origH || (ar ? Number(ar[1]) || 0 : 0),
            focusPos,
            ext: 'jpg',
            alt: '',
          });
          continue;
        }
        out.push({
          type,
          poster: upgradeTwitterImageUrl(baseUrl, 'large') || baseUrl,
          videoUrl: bestMp4,
          balancedVideoUrl: balancedMp4,
          origUrl: bestMp4,
          width: origW || (ar ? Number(ar[0]) || 0 : 0),
          height: origH || (ar ? Number(ar[1]) || 0 : 0),
          ext: 'mp4',
          durationMs: Number(m.video_info && m.video_info.duration_millis) || 0,
        });
      }
    }
    return out;
  }

  function extractTweetLinkCard(tweetObj) {
    const bvs = tweetObj?.card?.legacy?.binding_values;
    if (!Array.isArray(bvs) || bvs.length === 0) return null;
    const map = {};
    for (const kv of bvs) {
      if (!kv || !kv.key || !kv.value) continue;
      map[kv.key] = kv.value;
    }
    const title = map.title?.string_value || '';
    const cardUrl = map.card_url?.string_value || tweetObj?.card?.legacy?.url || '';
    const domain = map.vanity_url?.string_value || map.domain?.string_value || '';
    const imgUrl =
      map.summary_photo_image_large?.image_value?.url ||
      map.summary_photo_image?.image_value?.url ||
      map.thumbnail_image_large?.image_value?.url ||
      map.thumbnail_image?.image_value?.url ||
      map.photo_image_full_size_large?.image_value?.url ||
      '';
    if (!title || !cardUrl) return null;
    return { title, url: cardUrl, domain, imgUrl };
  }

  function parseSingleTweetModel(rawTweet, depth = 0) {
    const t = unwrapTweetResultObj(rawTweet);
    if (!t || !t.legacy) return null;
    const legacy = t.legacy;
    const userObj = unwrapUserResultObj(t.core?.user_results?.result);
    const uLegacy = (userObj && userObj.legacy) || {};
    const uCore = (userObj && userObj.core) || {};

    let retweetedBy = '';
    if (depth === 0 && legacy.retweeted_status_result?.result) {
      const inner = parseSingleTweetModel(legacy.retweeted_status_result.result, 1);
      if (inner) {
        inner.retweetedBy = String(uCore.name || uLegacy.name || uCore.screen_name || uLegacy.screen_name || '');
        return inner;
      }
    }

    const tweetId = String(t.rest_id || legacy.id_str || '');
    if (!tweetId) return null;
    const screenName = String(uCore.screen_name || uLegacy.screen_name || '');
    const name = String(uCore.name || uLegacy.name || screenName || t('likes_unknown_user'));
    const avatar = String(
      (userObj && userObj.avatar && userObj.avatar.image_url) ||
        uLegacy.profile_image_url_https ||
        ''
    );
    const verified = Boolean((userObj && userObj.is_blue_verified) || uLegacy.verified);
    const verifiedType = String(uLegacy.verified_type || '');

    const noteRes = t.note_tweet?.note_tweet_results?.result;
    const rawText = String((noteRes && noteRes.text) || legacy.full_text || '');
    const entities = (noteRes && noteRes.entity_set) || legacy.entities || {};
    const media = extractTweetMediaList(legacy);

    // Collect media t.co URLs & quoted tweet t.co URLs to strip from displayed text (matches native X)
    const stripUrls = new Set();
    const rawMediaArr = [
      ...(Array.isArray(legacy.entities?.media) ? legacy.entities.media : []),
      ...(Array.isArray(legacy.extended_entities?.media) ? legacy.extended_entities.media : []),
    ];
    for (const m of rawMediaArr) {
      if (m && m.url) stripUrls.add(m.url);
    }
    const quotedStatusPermalink = legacy.quoted_status_permalink?.url || '';
    const quotedTweet =
      depth === 0 && t.quoted_status_result?.result
        ? parseSingleTweetModel(t.quoted_status_result.result, 1)
        : null;
    if (quotedTweet && quotedStatusPermalink) {
      stripUrls.add(quotedStatusPermalink);
    }

    const card = media.length === 0 && !quotedTweet ? extractTweetLinkCard(t) : null;
    if (card && card.url) {
      stripUrls.add(card.url);
    }

    return {
      tweetId,
      authorUid: String((userObj && userObj.rest_id) || uLegacy.id_str || ''),
      screenName,
      name,
      avatar,
      verified,
      verifiedType,
      retweetedBy,
      createdAt: String(legacy.created_at || ''),
      inReplyToScreenName: String(legacy.in_reply_to_screen_name || ''),
      rawText,
      entities,
      stripUrls,
      media,
      quotedTweet,
      card,
      replyCount: Number(legacy.reply_count) || 0,
      retweetCount: Number(legacy.retweet_count) || 0,
      favoriteCount: Number(legacy.favorite_count) || 0,
      viewsCount: Number(t.views && t.views.count) || 0,
      favorited: typeof legacy.favorited === 'boolean' ? legacy.favorited : true,
      retweeted: Boolean(legacy.retweeted),
      bookmarked: Boolean(legacy.bookmarked),
      tweetPath: screenName ? `/${screenName}/status/${tweetId}` : `/i/web/status/${tweetId}`,
    };
  }

  function parseLikesTimelinePayload(data) {
    const timeline =
      extractTimelineFromGraphqlData(data) ||
      (data?.data?.user?.result?.timeline_v2?.instructions
        ? data.data.user.result.timeline_v2
        : null) ||
      (data?.data?.user?.result?.timeline?.instructions ? data.data.user.result.timeline : null);
    if (!timeline || !Array.isArray(timeline.instructions)) return null;
    const tweets = [];
    let bottomCursor = '';

    for (const instr of timeline.instructions) {
      if (!instr || typeof instr !== 'object') continue;
      const entries = Array.isArray(instr.entries)
        ? instr.entries
        : instr.entry
          ? [instr.entry]
          : [];
      for (const entry of entries) {
        if (!entry || typeof entry !== 'object') continue;
        const eid = String(entry.entryId || entry.entry_id || '');
        const c = entry.content;
        if (!c || typeof c !== 'object') continue;
        if (c.cursorType === 'Bottom' || eid.startsWith('cursor-bottom-')) {
          bottomCursor = String(c.value || '');
          continue;
        }
        if (isTimelineCursorEntry(entry)) continue;
        const rawTweet = c.itemContent?.tweet_results?.result || null;
        if (!rawTweet) continue;
        const model = parseSingleTweetModel(rawTweet, 0);
        if (model) tweets.push(model);
      }
    }
    return { tweets, bottomCursor };
  }

  async function fetchProfileLikesPage(route, { reset = false } = {}) {
    const il = state.inlineLikes;
    const myUid = getLoggedInUserId();
    if (!myUid) {
      il.accountUid = '';
      il.handle = route.handle;
      il.items = [];
      il.seenIds = new Set();
      il.bottomCursor = '';
      il.reachedEnd = false;
      il.loading = false;
      il.error = t('please_login_refresh');
      il.errorKind = 'auth';
      renderInlineLikesFeed(route);
      return;
    }

    if (reset) {
      il.items = [];
      il.seenIds = new Set();
      il.bottomCursor = '';
      il.reachedEnd = false;
      il.emptyCursorPages = 0;
      il.error = '';
      il.errorKind = '';
      il.generation = (il.generation || 0) + 1;
      // Clear in-flight loading flag when superseding an older generation so reset never wedges
      il.loading = false;
    }

    if (il.loading) return;
    if (!reset && il.reachedEnd) return;

    il.accountUid = myUid;
    il.handle = route.handle;
    il.loading = true;
    il.lastAttemptAt = Date.now();
    il.error = '';
    il.errorKind = '';
    const gen = il.generation;
    const cursorToUse = reset ? '' : il.bottomCursor;
    renderInlineLikesFeed(route);

    const requestOnce = async (forceRescanWebpack) => {
      if (forceRescanWebpack) scanWebpackForLikesQueryIds(true);
      const queryId = resolveLikesQueryId('Likes');
      const base = state.capturedGqlBase || `${location.origin}/i/api/graphql`;
      const isXweb = /^https:\/\/api\.(?:x|twitter)\.com\/graphql$/i.test(base);
      const sampleVars = (state.likesGqlCache && state.likesGqlCache.sampleVars) || {};
      const variables = isXweb
        ? {
            screenName: route.rawHandle,
            count: 20,
            includePromotedContent: false,
            ...(cursorToUse ? { cursor: cursorToUse } : {}),
          }
        : {
            ...sampleVars,
            userId: String(myUid),
            count: 20,
            includePromotedContent: false,
            withClientEventToken: false,
            withBirdwatchNotes: false,
            withVoice: true,
            ...(cursorToUse ? { cursor: cursorToUse } : {}),
          };

      const params = new URLSearchParams();
      params.set('variables', JSON.stringify(variables));
      if (!isXweb) {
        params.set('features', buildLikesTimelineFeaturesJson());
        params.set('fieldToggles', buildLikesTimelineFieldTogglesJson());
      }
      const url = `${base}/${queryId}/Likes?${params.toString()}`;
      return xApi(url, {
        contentType: 'application/json',
        timeoutMs: 15_000,
        expectedAccountUid: myUid,
      });
    };

    try {
      let r = await requestOnce(false);
      if (gen !== il.generation) return;

      // On stale queryId (404/400), drop stale cache, re-scan webpack chunks, and retry once
      if (!r.ok && (r.status === 404 || r.status === 400)) {
        state.likesActionQueryIds.Likes = '';
        state.likesGqlCache = null;
        r = await requestOnce(true);
        if (gen !== il.generation) return;
      }

      if (!r.ok || !r.data) {
        if (r.status === 429) {
          const until = r.rateLimitedUntil || Date.now() + 60_000;
          il.rateLimitedUntil = until;
          const waitSec = Math.max(5, Math.ceil((until - Date.now()) / 1000));
          il.error = t('likes_rl_err', { sec: waitSec });
          il.errorKind = 'ratelimit';
        } else if (r.status === 404 || r.status === 400) {
          il.error = t('likes_qid_err');
          il.errorKind = 'queryid';
        } else {
          il.error = t('likes_net_err');
          il.errorKind = 'network';
        }
        return;
      }
      il.rateLimitedUntil = 0;

      const parsed = parseLikesTimelinePayload(r.data);
      if (!parsed) {
        il.error = t('likes_parse_err');
        il.errorKind = 'parse';
        return;
      }

      let added = 0;
      for (const tw of parsed.tweets) {
        if (!il.seenIds.has(tw.tweetId)) {
          il.seenIds.add(tw.tweetId);
          il.items.push(tw);
          added++;
        }
      }

      const nextCursor = parsed.bottomCursor || '';
      const hasFreshCursor =
        Boolean(nextCursor) &&
        nextCursor !== cursorToUse &&
        !nextCursor.startsWith('0|') &&
        !nextCursor.startsWith('-1|');
      if (added > 0) {
        il.emptyCursorPages = 0;
      } else {
        il.emptyCursorPages = (il.emptyCursorPages || 0) + 1;
      }
      // Allow up to 3 consecutive tombstone/duplicate pages if cursor is still advancing
      const validNext = hasFreshCursor && (added > 0 || il.emptyCursorPages < 3);
      il.bottomCursor = validNext ? nextCursor : '';
      il.reachedEnd = !validNext;
      il.loadedAt = Date.now();
    } finally {
      if (gen === il.generation) {
        il.loading = false;
        renderInlineLikesFeed(route);
      }
    }
  }

  async function toggleInlineTweetLike(model, btn, countEl) {
    const myUid = getLoggedInUserId();
    if (!myUid || !model || !model.tweetId) return;
    const prevLiked = Boolean(model.favorited);
    const prevCount = Number(model.favoriteCount) || 0;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    const applyVisual = (liked, cnt) => {
      model.favorited = liked;
      model.favoriteCount = cnt;
      btn.classList.toggle('is-liked', liked);
      const likeTip = liked ? t('likes_unlike') : t('likes_like');
      btn.setAttribute('aria-label', likeTip);
      btn.setAttribute('data-xenh-tip', likeTip);
      const iconWrap = btn.querySelector('.xenh-plikes-act-ico');
      if (iconWrap) {
        iconWrap.replaceChildren(createSvgIcon(liked ? ICONS.heartFilled : ICONS.heart, '18.75px'));
      }
      if (countEl) countEl.textContent = formatCompactNumber(cnt);
    };

    applyVisual(nextLiked, nextCount);
    btn.disabled = true;

    try {
      const opName = nextLiked ? 'FavoriteTweet' : 'UnfavoriteTweet';
      const qid = resolveLikesQueryId(opName);
      const base = state.capturedGqlBase || `${location.origin}/i/api/graphql`;
      let ok = false;

      if (qid) {
        const res = await xApi(`${base}/${qid}/${opName}`, {
          method: 'POST',
          contentType: 'application/json',
          body: JSON.stringify({
            variables: { tweet_id: model.tweetId },
            queryId: qid,
          }),
          expectedAccountUid: myUid,
        });
        ok = Boolean(res.ok);
      }

      if (!ok) {
        const restEp = nextLiked
          ? `${location.origin}/i/api/1.1/favorites/create.json`
          : `${location.origin}/i/api/1.1/favorites/destroy.json`;
        const res2 = await xApi(restEp, {
          method: 'POST',
          contentType: 'application/x-www-form-urlencoded',
          body: `id=${encodeURIComponent(model.tweetId)}`,
          expectedAccountUid: myUid,
        });
        ok = Boolean(res2.ok);
      }

      if (!ok) {
        applyVisual(prevLiked, prevCount);
        showToast(nextLiked ? t('likes_like_fail') : t('likes_unlike_fail'));
      }
    } finally {
      btn.disabled = false;
    }
  }

  async function toggleInlineTweetBookmark(model, btn) {
    const myUid = getLoggedInUserId();
    if (!myUid || !model || !model.tweetId) return;
    const prevBm = Boolean(model.bookmarked);
    const nextBm = !prevBm;

    const applyVisual = (bm) => {
      model.bookmarked = bm;
      btn.classList.toggle('is-bookmarked', bm);
      const bmTip = bm ? t('likes_bm_del') : t('likes_bm_add');
      btn.setAttribute('aria-label', bmTip);
      btn.setAttribute('data-xenh-tip', bmTip);
      const iconWrap = btn.querySelector('.xenh-plikes-act-ico');
      if (iconWrap) {
        iconWrap.replaceChildren(createSvgIcon(bm ? ICONS.bookmarkFilled : ICONS.bookmark, '18.75px'));
      }
    };

    applyVisual(nextBm);
    btn.disabled = true;

    try {
      const opName = nextBm ? 'CreateBookmark' : 'DeleteBookmark';
      const qid = resolveLikesQueryId(opName);
      const base = state.capturedGqlBase || `${location.origin}/i/api/graphql`;
      let ok = false;
      if (qid) {
        const res = await xApi(`${base}/${qid}/${opName}`, {
          method: 'POST',
          contentType: 'application/json',
          body: JSON.stringify({
            variables: { tweet_id: model.tweetId },
            queryId: qid,
          }),
          expectedAccountUid: myUid,
        });
        ok = Boolean(res.ok);
      }
      if (!ok) {
        applyVisual(prevBm);
        showToast(nextBm ? t('likes_bm_add_fail') : t('likes_bm_del_fail'));
      } else {
        showToast(nextBm ? t('likes_bm_added') : t('likes_bm_removed'));
      }
    } finally {
      btn.disabled = false;
    }
  }

  function openInlineLikesImageLightbox(photos, startIdx, model) {
    closeInlineLikesImageLightbox();
    if (!Array.isArray(photos) || photos.length === 0) return;
    let idx = Math.max(0, Math.min(startIdx, photos.length - 1));

    const overlay = document.createElement('div');
    overlay.id = 'xenh-likes-img-lightbox';

    const img = document.createElement('img');
    img.className = 'xenh-plikes-lb-img';
    overlay.appendChild(img);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'xenh-plikes-lb-btn xenh-plikes-lb-close';
    closeBtn.setAttribute('aria-label', t('likes_close_preview'));
    closeBtn.appendChild(createSvgIcon(ICONS.close, '20px'));
    overlay.appendChild(closeBtn);

    let dlBtn = null;
    if (state.config.enableMediaDownloadBtn) {
      dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'xenh-plikes-lb-btn xenh-plikes-lb-dl';
      dlBtn.setAttribute('aria-label', t('dl_orig_photo'));
      dlBtn.setAttribute('data-xenh-tip', t('dl_orig_photo'));
      dlBtn.appendChild(createSvgIcon(ICONS.download, '20px'));
      overlay.appendChild(dlBtn);
    }

    let prevBtn = null;
    let nextBtn = null;
    if (photos.length > 1) {
      prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'xenh-plikes-lb-btn xenh-plikes-lb-prev';
      prevBtn.setAttribute('aria-label', t('likes_prev_img'));
      prevBtn.textContent = '‹';
      prevBtn.style.fontSize = '24px';
      overlay.appendChild(prevBtn);

      nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'xenh-plikes-lb-btn xenh-plikes-lb-next';
      nextBtn.setAttribute('aria-label', t('likes_next_img'));
      nextBtn.textContent = '›';
      nextBtn.style.fontSize = '24px';
      overlay.appendChild(nextBtn);
    }

    const buildSlideBundle = () => {
      const cur = photos[idx];
      return {
        items: [{ url: cur.origUrl || cur.displayUrl, ext: cur.ext || 'jpg', kind: 'photo' }],
        totalCount: photos.length,
        currentIndex: idx + 1,
        tweetUrl: `https://x.com${model.tweetPath}`,
        info: { screenName: model.screenName, tweetId: model.tweetId },
      };
    };

    const syncSlide = () => {
      const cur = photos[idx];
      img.src = cur.origUrl || cur.displayUrl;
      img.alt = cur.alt || '';
      if (prevBtn) prevBtn.style.display = idx > 0 ? 'inline-flex' : 'none';
      if (nextBtn) nextBtn.style.display = idx < photos.length - 1 ? 'inline-flex' : 'none';
      if (dlBtn) {
        if (dlBtn._xenhResetTimer) {
          clearTimeout(dlBtn._xenhResetTimer);
          dlBtn._xenhResetTimer = 0;
        }
        dlBtn._xenhDlRunToken = '';
        dlBtn.classList.remove('xenh-downloaded');
        applyDownloadButtonIdleState(dlBtn, buildSlideBundle(), '20px');
      }
    };

    const cleanup = () => {
      window.removeEventListener('keydown', onKey, true);
      overlay._xenhCleanup = null;
      overlay.remove();
      scheduleInlineLikesPlaybackUpdate({ immediate: true });
    };
    overlay._xenhCleanup = cleanup;
    pauseAllInlineLikesVideos({ keepManual: true, preserveUserPaused: true });
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        cleanup();
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        e.preventDefault();
        e.stopPropagation();
        idx--;
        syncSlide();
      } else if (e.key === 'ArrowRight' && idx < photos.length - 1) {
        e.preventDefault();
        e.stopPropagation();
        idx++;
        syncSlide();
      }
    };

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      cleanup();
    });
    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (idx > 0) {
          idx--;
          syncSlide();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (idx < photos.length - 1) {
          idx++;
          syncSlide();
        }
      });
    }
    if (dlBtn) {
      dlBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dlBtn.classList.contains('xenh-busy')) return;
        runMediaDownload(dlBtn, buildSlideBundle(), '20px');
      });
    }
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) cleanup();
    });
    window.addEventListener('keydown', onKey, true);
    syncSlide();
    document.body.appendChild(overlay);
  }

  const TWEMOJI_SEQ_RE =
    /(?:[\u{1F1E6}-\u{1F1FF}]{2}|[#*0-9]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*)/gu;

  function emojiSeqToTwemojiUrl(seq) {
    const hasZwj = seq.includes('\u200d');
    const hexParts = [];
    for (const ch of seq) {
      const cp = ch.codePointAt(0);
      if (cp === 0xfe0f && !hasZwj) continue;
      hexParts.push(cp.toString(16));
    }
    if (hexParts.length === 0) return '';
    return `https://abs-0.twimg.com/emoji/v2/svg/${hexParts.join('-')}.svg`;
  }

  function appendTextWithTwemoji(container, text) {
    if (!text) return;
    let lastIdx = 0;
    TWEMOJI_SEQ_RE.lastIndex = 0;
    let m;
    while ((m = TWEMOJI_SEQ_RE.exec(text)) !== null) {
      if (m.index > lastIdx) {
        container.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
      }
      const seq = m[0];
      const svgUrl = emojiSeqToTwemojiUrl(seq);
      if (svgUrl) {
        const img = document.createElement('img');
        img.className = 'xenh-twemoji';
        img.src = svgUrl;
        img.alt = seq;
        img.draggable = false;
        img.loading = 'lazy';
        img.addEventListener(
          'error',
          () => {
            try {
              if (img.parentNode) img.parentNode.replaceChild(document.createTextNode(seq), img);
            } catch (_) {}
          },
          { once: true }
        );
        container.appendChild(img);
      } else {
        container.appendChild(document.createTextNode(seq));
      }
      lastIdx = m.index + seq.length;
    }
    if (lastIdx < text.length) {
      container.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  function appendRichTweetText(container, model, onSpaNavigate) {
    let text = String(model.rawText || '');
    if (model.stripUrls && model.stripUrls.size > 0) {
      for (const u of model.stripUrls) {
        text = text.split(u).join('');
      }
    }
    text = text.trim();
    if (!text) return false;

    const urlMap = new Map();
    const urlEntities = Array.isArray(model.entities && model.entities.urls)
      ? model.entities.urls
      : [];
    for (const u of urlEntities) {
      if (u && u.url) {
        urlMap.set(u.url, {
          expanded: u.expanded_url || u.url,
          display: u.display_url || u.expanded_url || u.url,
        });
      }
    }

    const tokenRe =
      /(https?:\/\/t\.co\/[A-Za-z0-9]+|https?:\/\/[A-Za-z0-9][-A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%]*[A-Za-z0-9/#_=]|(?<![A-Za-z0-9_])@[A-Za-z0-9_]{1,15}|(?<![A-Za-z0-9_])#[\p{L}\p{N}_]+|(?<![A-Za-z0-9_])\$[A-Za-z][A-Za-z0-9_]{0,10})/gu;
    let lastIdx = 0;
    let m;
    while ((m = tokenRe.exec(text)) !== null) {
      if (m.index > lastIdx) {
        appendTextWithTwemoji(container, decodeBasicHtmlEntities(text.slice(lastIdx, m.index)));
      }
      const tok = m[0];
      const a = document.createElement('a');
      if (tok.startsWith('http://') || tok.startsWith('https://')) {
        const mapped = urlMap.get(tok);
        const rawHref = decodeBasicHtmlEntities(mapped ? mapped.expanded : tok);
        const safeHref = isSafeHttpUrl(rawHref) ? rawHref : isSafeHttpUrl(tok) ? decodeBasicHtmlEntities(tok) : '#';
        a.href = safeHref;
        a.textContent = decodeBasicHtmlEntities(mapped ? mapped.display : tok);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.addEventListener('click', (e) => e.stopPropagation());
      } else if (tok.startsWith('@')) {
        const targetPath = `/${tok.slice(1)}`;
        a.href = targetPath;
        a.textContent = tok;
        a.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          state.inlineLikes.savedScrollY = window.scrollY || 0;
          state.inlineLikes.needsScrollRestore = true;
          onSpaNavigate(targetPath);
        });
      } else if (tok.startsWith('#') || tok.startsWith('$')) {
        const targetPath = `/search?q=${encodeURIComponent(tok)}&src=hashtag_click`;
        a.href = targetPath;
        a.textContent = tok;
        a.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          state.inlineLikes.savedScrollY = window.scrollY || 0;
          state.inlineLikes.needsScrollRestore = true;
          onSpaNavigate(targetPath);
        });
      }
      container.appendChild(a);
      lastIdx = m.index + tok.length;
    }
    if (lastIdx < text.length) {
      appendTextWithTwemoji(container, decodeBasicHtmlEntities(text.slice(lastIdx)));
    }
    return true;
  }

  const INLINE_VIDEO_SPEEDS = Object.freeze([0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]);
  let activeInlineVideoMenu = null; // { wrap, close }
  let inlineVideoMenuDismissInstalled = false;

  function closeActiveInlineVideoMenu(exceptWrap, opts) {
    if (activeInlineVideoMenu && activeInlineVideoMenu.wrap !== exceptWrap) {
      const fn = activeInlineVideoMenu.close;
      activeInlineVideoMenu = null;
      try {
        fn(opts || {});
      } catch (_) {}
    }
  }

  function ensureInlineVideoMenuDismissInstalled() {
    if (inlineVideoMenuDismissInstalled) return;
    inlineVideoMenuDismissInstalled = true;
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!activeInlineVideoMenu) return;
        const target = e && e.target;
        if (
          target &&
          target.closest &&
          activeInlineVideoMenu.wrap &&
          target.closest('.xenh-plikes-vsettings') &&
          activeInlineVideoMenu.wrap.contains(target)
        ) {
          return;
        }
        closeActiveInlineVideoMenu(null, { fromOutsidePointer: true });
      },
      true
    );
    document.addEventListener(
      'keydown',
      (e) => {
        if (activeInlineVideoMenu && e && e.key === 'Escape') {
          closeActiveInlineVideoMenu(null, { fromOutsidePointer: false });
        }
      },
      true
    );
  }

  function formatInlineVideoDuration(sec) {
    const n = Number(sec);
    if (!Number.isFinite(n) || n < 0) return '0:00';
    const total = Math.floor(n);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const pad2 = (x) => String(x).padStart(2, '0');
    return hrs > 0 ? `${hrs}:${pad2(mins)}:${pad2(secs)}` : `${mins}:${pad2(secs)}`;
  }

  function syncAllInlineLikesMuteState(muted) {
    const isMuted = Boolean(muted);
    for (const v of inlineLikesVideoMgr.videos) {
      if (!v || isGifVideoElement(v)) continue;
      if (v.muted !== isMuted) {
        try {
          v.muted = isMuted;
        } catch (_) {}
      }
      if (typeof v._xenhSyncVolumeUi === 'function') {
        try {
          v._xenhSyncVolumeUi();
        } catch (_) {}
      }
    }
  }

  function createInlineLikesVideoPlayer(m, { isSingle, aspect, grid, cell }) {
    const isGif = m.type === 'animated_gif';
    const playUrl =
      (state.config.forceMaxMediaQuality ? m.videoUrl : m.balancedVideoUrl || m.videoUrl) || '';

    // Lock container aspect ratio upfront so lazy attach & offscreen unload cause ZERO layout shift
    let isCompactPortrait = false;
    if (isSingle) {
      if (!aspect || aspect > 1) {
        grid.classList.add('is-wide-video');
        cell.style.aspectRatio = aspect > 0 ? `${m.width} / ${m.height}` : '16 / 9';
      } else {
        const estWidth = Math.max(160, Math.round(510 * aspect));
        isCompactPortrait = estWidth < 252;
        cell.style.aspectRatio = `${m.width} / ${m.height}`;
        cell.style.width = `${estWidth}px`;
        cell.style.maxWidth = '100%';
      }
    }

    const wrap = document.createElement('div');
    wrap.className = `xenh-plikes-vplayer${isGif ? ' is-gif' : ''}${isCompactPortrait ? ' is-compact' : ''}`;
    wrap.tabIndex = 0;

    const video = document.createElement('video');
    video.className = 'xenh-plikes-video';
    video.playsInline = true;
    video.controls = false;
    video.preload = 'none';
    video.loop = true;
    if (m.poster) video.poster = m.poster;
    if (playUrl) {
      video.setAttribute('data-xenh-video-src', playUrl);
    }

    if (isGif) {
      video.muted = true;
      video.setAttribute('data-xenh-gif', '1');
    } else {
      applySyncedVolumeToLikesVideo(video);
      video.muted = Boolean(videoVolumeSync.sessionMuted) || isZeroVideoVolume(video.volume);
    }

    wrap.appendChild(video);

    if (m.poster) {
      const posterImg = document.createElement('img');
      posterImg.className = 'xenh-plikes-vposter';
      posterImg.src = m.poster;
      posterImg.alt = '';
      posterImg.loading = 'lazy';
      posterImg.decoding = 'async';
      wrap.appendChild(posterImg);
    }

    // Center translucent dark-gray Play button + loading spinner (pointer-events: none so clicks/right-clicks hit video directly)
    const center = document.createElement('div');
    center.className = 'xenh-plikes-vcenter';
    const playBadge = document.createElement('div');
    playBadge.className = 'xenh-plikes-vplay-badge';
    playBadge.appendChild(createSvgIcon(ICONS.play, '34px'));
    const spin = document.createElement('div');
    spin.className = 'xenh-plikes-vspin';
    center.appendChild(playBadge);
    center.appendChild(spin);
    wrap.appendChild(center);

    const pState = getInlineLikesPlayerState(video);
    pState.src = playUrl;
    pState.isGif = isGif;
    pState.wrap = wrap;
    pState.durationSec = m.durationMs > 0 ? m.durationMs / 1000 : 0;

    let hideCtrlTimer = 0;
    let isHoveringBar = false;
    let isSeeking = false;
    let isAdjustingVolume = false;
    let isSettingsOpen = false;
    let menuDismissedOutsideAt = 0;

    const clearHideCtrlTimer = () => {
      if (hideCtrlTimer) {
        clearTimeout(hideCtrlTimer);
        hideCtrlTimer = 0;
      }
    };

    const scheduleHideControls = () => {
      clearHideCtrlTimer();
      if (isGif || isHoveringBar || isSeeking || isAdjustingVolume || isSettingsOpen || video.paused) {
        return;
      }
      hideCtrlTimer = setTimeout(() => {
        hideCtrlTimer = 0;
        if (!video.paused && !isHoveringBar && !isSeeking && !isAdjustingVolume && !isSettingsOpen) {
          wrap.classList.remove('is-controls-visible');
        }
      }, 2200);
    };

    const showControlsTemporarily = () => {
      if (isGif) return;
      wrap.classList.add('is-controls-visible');
      scheduleHideControls();
    };

    const togglePlayPause = () => {
      if (video.paused) {
        playInlineLikesVideo(video, { manual: true });
      } else {
        pauseInlineLikesVideo(video, { byUser: true });
      }
    };

    // Click ANYWHERE on video/poster toggles play/pause identically in Edge (Chromium) & Zen (Firefox)
    wrap.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('.xenh-plikes-vbar')) {
        return;
      }
      if (Date.now() - menuDismissedOutsideAt < 350) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (Date.now() - (pState.justUnmutedFromFallbackAt || 0) < 400) {
        pState.justUnmutedFromFallbackAt = 0;
        e.preventDefault();
        e.stopPropagation();
        showControlsTemporarily();
        return;
      }
      if (!video.paused && pState.autoMutedFallback && !isZeroVideoVolume(video.volume)) {
        pState.autoMutedFallback = false;
        videoVolumeSync.sessionMuted = false;
        videoVolumeSync.userExplicitMute = false;
        video.muted = false;
        syncVolumeUi();
        e.preventDefault();
        e.stopPropagation();
        showControlsTemporarily();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      togglePlayPause();
      showControlsTemporarily();
    });

    if (isGif) {
      const badge = document.createElement('span');
      badge.className = 'xenh-plikes-media-badge';
      badge.textContent = 'GIF';
      wrap.appendChild(badge);

      const syncGifUi = () => {
        wrap.classList.toggle('is-playing', !video.paused);
      };
      pState.syncUi = syncGifUi;
      video.addEventListener('loadeddata', () => {
        wrap.classList.add('is-ready');
        wrap.classList.remove('is-loading');
      });
      video.addEventListener('playing', () => {
        wrap.classList.add('is-playing', 'is-ready');
        wrap.classList.remove('is-loading');
      });
      video.addEventListener('play', syncGifUi);
      video.addEventListener('pause', () => {
        wrap.classList.remove('is-playing', 'is-loading');
      });
      video.addEventListener('waiting', () => {
        if (!video.paused) wrap.classList.add('is-loading');
      });
      video.addEventListener('error', () => {
        if (!pState.attached || !video.getAttribute('src')) return;
        wrap.classList.remove('is-loading', 'is-playing');
      });

      cell.appendChild(wrap);
      registerInlineLikesVideo(video);
      return video;
    }

    // --- Regular Video: Official-X-style hover/pause bottom control bar (clean video surface when playing) ---
    const bar = document.createElement('div');
    bar.className = 'xenh-plikes-vbar';
    bar.addEventListener('click', (e) => e.stopPropagation());
    bar.addEventListener('mouseenter', () => {
      isHoveringBar = true;
      clearHideCtrlTimer();
      wrap.classList.add('is-controls-visible');
    });
    bar.addEventListener('mouseleave', () => {
      isHoveringBar = false;
      scheduleHideControls();
    });

    // Seek progress bar (with hover time preview)
    const progWrap = document.createElement('div');
    progWrap.className = 'xenh-plikes-vprog';
    const progTrack = document.createElement('div');
    progTrack.className = 'xenh-plikes-vprog-track';
    const progBuf = document.createElement('div');
    progBuf.className = 'xenh-plikes-vprog-buf';
    const progFill = document.createElement('div');
    progFill.className = 'xenh-plikes-vprog-fill';
    const progThumb = document.createElement('div');
    progThumb.className = 'xenh-plikes-vprog-thumb';
    const progTip = document.createElement('div');
    progTip.className = 'xenh-plikes-vprog-tip';
    progTrack.appendChild(progBuf);
    progTrack.appendChild(progFill);
    progTrack.appendChild(progThumb);
    progWrap.appendChild(progTip);
    progWrap.appendChild(progTrack);
    bar.appendChild(progWrap);

    // Control buttons row — official X order:
    // Left: [Play/Pause]
    // Right: [0:02 / 0:22] [Volume + vertical pill popover] [Settings gear + speed menu] [PiP] [Fullscreen]
    const row = document.createElement('div');
    row.className = 'xenh-plikes-vrow';
    const leftGroup = document.createElement('div');
    leftGroup.className = 'xenh-plikes-vgroup';
    const rightGroup = document.createElement('div');
    rightGroup.className = 'xenh-plikes-vgroup';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'xenh-plikes-vbtn';
    playBtn.setAttribute('aria-label', t('vp_play_pause'));
    leftGroup.appendChild(playBtn);

    const timeLabel = document.createElement('span');
    timeLabel.className = 'xenh-plikes-vtime';
    rightGroup.appendChild(timeLabel);

    // Volume group: vertical translucent pill popover directly above mute icon (official X design)
    const volBox = document.createElement('div');
    volBox.className = 'xenh-plikes-vvol';
    const volPop = document.createElement('div');
    volPop.className = 'xenh-plikes-vvol-pop';
    const volPill = document.createElement('div');
    volPill.className = 'xenh-plikes-vvol-pill';
    const volSlider = document.createElement('div');
    volSlider.className = 'xenh-plikes-vvol-slider';
    volSlider.tabIndex = 0;
    volSlider.setAttribute('role', 'slider');
    volSlider.setAttribute('aria-label', t('vp_volume'));
    volSlider.setAttribute('aria-orientation', 'vertical');
    volSlider.setAttribute('aria-valuemin', '0');
    volSlider.setAttribute('aria-valuemax', '100');
    volSlider.setAttribute('aria-valuenow', '0');
    volSlider.setAttribute('aria-valuetext', '0%');
    const volTrack = document.createElement('div');
    volTrack.className = 'xenh-plikes-vvol-track';
    const volFill = document.createElement('div');
    volFill.className = 'xenh-plikes-vvol-fill';
    const volThumb = document.createElement('div');
    volThumb.className = 'xenh-plikes-vvol-thumb';
    volTrack.appendChild(volFill);
    volTrack.appendChild(volThumb);
    volSlider.appendChild(volTrack);
    volPill.appendChild(volSlider);
    volPop.appendChild(volPill);

    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'xenh-plikes-vbtn xenh-plikes-vmute-btn';
    muteBtn.setAttribute('aria-label', t('vp_mute_toggle'));
    volBox.appendChild(volPop);
    volBox.appendChild(muteBtn);
    rightGroup.appendChild(volBox);

    // Settings gear button + playback speed floating menu (official X design)
    const settingsBox = document.createElement('div');
    settingsBox.className = 'xenh-plikes-vsettings';
    const settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'xenh-plikes-vbtn xenh-plikes-vsettings-btn';
    settingsBtn.setAttribute('aria-label', t('vp_settings'));
    settingsBtn.setAttribute('aria-haspopup', 'menu');
    settingsBtn.setAttribute('aria-expanded', 'false');
    settingsBtn.title = t('vp_speed');
    settingsBtn.appendChild(createSvgIcon(ICONS.settings, '18px'));

    const settingsMenu = document.createElement('div');
    settingsMenu.className = 'xenh-plikes-vmenu';
    settingsMenu.setAttribute('role', 'menu');
    const menuHead = document.createElement('div');
    menuHead.className = 'xenh-plikes-vmenu-head';
    menuHead.textContent = t('vp_speed');
    settingsMenu.appendChild(menuHead);

    const speedMenuItems = [];
    const closeSettingsMenu = ({ fromOutsidePointer = false } = {}) => {
      if (!isSettingsOpen) return;
      isSettingsOpen = false;
      if (fromOutsidePointer) {
        menuDismissedOutsideAt = Date.now();
      }
      settingsBox.classList.remove('is-open');
      wrap.classList.remove('is-menu-open');
      settingsBtn.setAttribute('aria-expanded', 'false');
      if (activeInlineVideoMenu && activeInlineVideoMenu.wrap === wrap) {
        activeInlineVideoMenu = null;
      }
      scheduleHideControls();
    };
    const openSettingsMenu = () => {
      ensureInlineVideoMenuDismissInstalled();
      closeActiveInlineVideoMenu(wrap);
      const wrapH =
        wrap.clientHeight || (wrap.getBoundingClientRect ? wrap.getBoundingClientRect().height : 0) || 0;
      if (wrapH > 90) {
        settingsMenu.style.maxHeight = `${Math.max(88, Math.min(204, Math.floor(wrapH - 54)))}px`;
      }
      isSettingsOpen = true;
      settingsBox.classList.add('is-open');
      wrap.classList.add('is-menu-open', 'is-controls-visible');
      settingsBtn.setAttribute('aria-expanded', 'true');
      clearHideCtrlTimer();
      activeInlineVideoMenu = { wrap, close: closeSettingsMenu };
    };
    pState.closeMenu = closeSettingsMenu;

    for (const spd of INLINE_VIDEO_SPEEDS) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'xenh-plikes-vmenu-item';
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('data-speed', String(spd));
      const labelSpan = document.createElement('span');
      labelSpan.textContent = spd === 1 ? t('vp_normal') : `${spd}x`;
      const checkSpan = document.createElement('span');
      checkSpan.className = 'xenh-plikes-vmenu-check';
      checkSpan.appendChild(createSvgIcon(ICONS.check, '15px'));
      item.appendChild(labelSpan);
      item.appendChild(checkSpan);
      item.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
          video.playbackRate = spd;
        } catch (_) {}
        syncUi();
        closeSettingsMenu();
        showControlsTemporarily();
      });
      settingsMenu.appendChild(item);
      speedMenuItems.push({ speed: spd, el: item });
    }
    settingsBox.appendChild(settingsMenu);
    settingsBox.appendChild(settingsBtn);
    rightGroup.appendChild(settingsBox);

    let pipBtn = null;
    if (document.pictureInPictureEnabled && !video.disablePictureInPicture) {
      pipBtn = document.createElement('button');
      pipBtn.type = 'button';
      pipBtn.className = 'xenh-plikes-vbtn xenh-plikes-vpip-btn';
      pipBtn.setAttribute('aria-label', t('vp_pip'));
      pipBtn.title = t('vp_pip');
      pipBtn.appendChild(createSvgIcon(ICONS.pip, '18px'));
      rightGroup.appendChild(pipBtn);
    }

    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = 'xenh-plikes-vbtn xenh-plikes-vfs-btn';
    fsBtn.setAttribute('aria-label', t('vp_fs'));
    fsBtn.title = t('vp_fs');
    rightGroup.appendChild(fsBtn);

    row.appendChild(leftGroup);
    row.appendChild(rightGroup);
    bar.appendChild(row);
    wrap.appendChild(bar);

    let lastPlayIcon = '';
    let lastMuteIcon = '';
    let lastFsIcon = '';

    const getDisplayedVolumePct = () => {
      const vol = normalizeVideoVolume(video.volume);
      const effectiveVol = vol === null ? 1 : vol;
      const isEffectivelyMuted = Boolean(video.muted) || isZeroVideoVolume(effectiveVol);
      if (isEffectivelyMuted) return 0;
      return Math.max(1, Math.min(100, Math.round(effectiveVol * 100)));
    };

    const syncVolumeUi = () => {
      const vol = normalizeVideoVolume(video.volume);
      const effectiveVol = vol === null ? 1 : vol;
      const isEffectivelyMuted = Boolean(video.muted) || isZeroVideoVolume(effectiveVol);
      const pct = isEffectivelyMuted ? 0 : Math.max(1, Math.min(100, Math.round(effectiveVol * 100)));

      volFill.style.height = `${pct}%`;
      volFill.style.opacity = pct > 0 ? '1' : '0';
      volThumb.style.bottom = `${pct}%`;
      volSlider.setAttribute('aria-valuenow', String(pct));
      volSlider.setAttribute('aria-valuetext', `${pct}%`);
      volSlider.setAttribute('data-volume', String(pct));
      volPill.title = t('vp_volume_pct', { pct });

      const iconKey = isEffectivelyMuted
        ? 'volumeMuted'
        : pct < 50
          ? 'volumeLow'
          : 'volumeHigh';
      if (iconKey !== lastMuteIcon) {
        lastMuteIcon = iconKey;
        const path = ICONS[iconKey];
        muteBtn.replaceChildren(createSvgIcon(path, '18px'));
      }
      const label = isEffectivelyMuted
        ? pState.autoMutedFallback
          ? t('vp_autoplay_blocked')
          : t('vp_unmute')
        : t('vp_mute_pct', { pct });
      muteBtn.setAttribute('aria-label', label);
      muteBtn.title = label;
    };
    video._xenhSyncVolumeUi = syncVolumeUi;

    let lastTimeLabelText = '';
    const syncProgressUi = (overrideFrac) => {
      // Skip hidden progress bar writes during background playback ticks
      if (
        typeof overrideFrac !== 'number' &&
        !isSeeking &&
        !video.paused &&
        !wrap.classList.contains('is-controls-visible')
      ) {
        return;
      }
      const dur =
        Number.isFinite(video.duration) && video.duration > 0 ? video.duration : pState.durationSec || 0;
      const rawCur = pState.attached ? Number(video.currentTime) || 0 : pState.savedTime || 0;
      const cur =
        typeof overrideFrac === 'number' && dur > 0
          ? overrideFrac * dur
          : Math.max(0, Math.min(dur || rawCur, rawCur));
      const pct =
        typeof overrideFrac === 'number'
          ? Math.max(0, Math.min(100, overrideFrac * 100))
          : dur > 0
            ? Math.max(0, Math.min(100, (cur / dur) * 100))
            : 0;

      progFill.style.width = `${pct}%`;
      progThumb.style.left = `${pct}%`;

      // Buffered bar
      let bufPct = 0;
      try {
        if (dur > 0 && video.buffered && video.buffered.length > 0) {
          const end = video.buffered.end(video.buffered.length - 1);
          bufPct = Math.max(0, Math.min(100, (end / dur) * 100));
        }
      } catch (_) {}
      progBuf.style.width = `${bufPct}%`;

      const nextLabel =
        dur > 0
          ? `${formatInlineVideoDuration(cur)} / ${formatInlineVideoDuration(dur)}`
          : formatInlineVideoDuration(cur);
      if (nextLabel !== lastTimeLabelText) {
        lastTimeLabelText = nextLabel;
        timeLabel.textContent = nextLabel;
      }
    };

    const syncRateMenuUi = () => {
      const curRate = Number(video.playbackRate) || 1;
      for (const entry of speedMenuItems) {
        const active = Math.abs(entry.speed - curRate) < 0.01;
        entry.el.classList.toggle('is-active', active);
        entry.el.setAttribute('aria-checked', active ? 'true' : 'false');
      }
      settingsBtn.title = curRate === 1 ? t('vp_speed') : t('vp_speed_x', { rate: curRate });
    };

    const syncUi = () => {
      const playing = !video.paused;
      wrap.classList.toggle('is-playing', playing);
      const nextPlayIcon = playing ? 'pause' : 'play';
      if (nextPlayIcon !== lastPlayIcon) {
        lastPlayIcon = nextPlayIcon;
        playBtn.replaceChildren(createSvgIcon(ICONS[nextPlayIcon], '18px'));
        const playLabel = playing ? t('vp_pause') : t('vp_play');
        playBtn.setAttribute('aria-label', playLabel);
        playBtn.title = playLabel;
      }
      const fsEl = getActiveFullscreenElement();
      const isFs = Boolean(
        fsEl && (fsEl === wrap || fsEl === video || (typeof fsEl.contains === 'function' && fsEl.contains(video)))
      );
      wrap.classList.toggle('is-fullscreen', isFs);
      const nextFsIcon = isFs ? 'exitFullscreen' : 'fullscreen';
      if (nextFsIcon !== lastFsIcon) {
        lastFsIcon = nextFsIcon;
        fsBtn.replaceChildren(createSvgIcon(ICONS[nextFsIcon], '18px'));
        const fsLabel = isFs ? t('vp_exit_fs') : t('vp_fs');
        fsBtn.setAttribute('aria-label', fsLabel);
        fsBtn.title = fsLabel;
      }
      syncRateMenuUi();
      syncVolumeUi();
      syncProgressUi();
    };
    pState.syncUi = syncUi;
    pState.onFullscreenStateChange = (isFs) => {
      isHoveringBar = false;
      closeSettingsMenu();
      wrap.classList.toggle('is-fullscreen', Boolean(isFs));
      syncUi();
      if (isFs) {
        try {
          if (typeof wrap.focus === 'function') wrap.focus({ preventScroll: true });
        } catch (_) {}
        showControlsTemporarily();
      } else {
        scheduleHideControls();
      }
    };

    const applySliderVolumePct = (rawPct) => {
      const pct = Math.max(0, Math.min(100, Math.round(Number(rawPct) || 0)));
      const nextVol = normalizeVideoVolume(pct / 100);
      if (nextVol === null) return;
      const curVol = normalizeVideoVolume(video.volume);
      if (curVol !== null && !isZeroVideoVolume(curVol) && isZeroVideoVolume(nextVol)) {
        videoVolumeSync.lastNonZeroVolume = curVol;
      }
      if (!isZeroVideoVolume(nextVol)) {
        videoVolumeSync.lastNonZeroVolume = nextVol;
        video.volume = nextVol;
        if (video.muted) video.muted = false;
        pState.autoMutedFallback = false;
        videoVolumeSync.sessionMuted = false;
        videoVolumeSync.userExplicitMute = false;
        syncAllInlineLikesMuteState(false);
      } else {
        video.volume = 0;
        if (!video.muted) video.muted = true;
        videoVolumeSync.sessionMuted = true;
        videoVolumeSync.userExplicitMute = true;
        syncAllInlineLikesMuteState(true);
      }
      syncVolumeUi();
    };

    const toggleMute = () => {
      const curVol = normalizeVideoVolume(video.volume);
      const isZero = isZeroVideoVolume(curVol);
      if (video.muted || isZero) {
        if (isZero) {
          const restore =
            videoVolumeSync.lastNonZeroVolume > MIN_AUDIBLE_VOLUME
              ? videoVolumeSync.lastNonZeroVolume
              : 0.5;
          video.volume = restore;
        }
        video.muted = false;
        pState.autoMutedFallback = false;
        videoVolumeSync.sessionMuted = false;
        videoVolumeSync.userExplicitMute = false;
        syncAllInlineLikesMuteState(false);
      } else {
        video.muted = true;
        videoVolumeSync.sessionMuted = true;
        videoVolumeSync.userExplicitMute = true;
        syncAllInlineLikesMuteState(true);
      }
      syncVolumeUi();
    };

    playBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeSettingsMenu();
      togglePlayPause();
      showControlsTemporarily();
    });

    muteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeSettingsMenu();
      toggleMute();
      showControlsTemporarily();
    });

    // Vertical volume pill pointer drag + click (0% at bottom -> 100% at top)
    const setVolumeByClientY = (clientY) => {
      const rect = volTrack.getBoundingClientRect ? volTrack.getBoundingClientRect() : null;
      if (!rect || rect.height <= 0) return;
      const frac = Math.max(0, Math.min(1, (rect.bottom - clientY) / rect.height));
      applySliderVolumePct(frac * 100);
    };

    volPill.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      closeSettingsMenu();
      isAdjustingVolume = true;
      volBox.classList.add('is-dragging');
      wrap.classList.add('is-vol-dragging');
      clearHideCtrlTimer();
      try {
        if (typeof volPill.setPointerCapture === 'function') {
          volPill.setPointerCapture(e.pointerId);
        }
      } catch (_) {}
      setVolumeByClientY(e.clientY);
    });
    volPill.addEventListener('pointermove', (e) => {
      if (!isAdjustingVolume) return;
      e.preventDefault();
      setVolumeByClientY(e.clientY);
    });
    const finishVolDrag = (e) => {
      if (!isAdjustingVolume) return;
      isAdjustingVolume = false;
      volBox.classList.remove('is-dragging');
      wrap.classList.remove('is-vol-dragging');
      try {
        if (e && typeof volPill.releasePointerCapture === 'function') {
          volPill.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
      scheduleHideControls();
    };
    volPill.addEventListener('pointerup', finishVolDrag);
    volPill.addEventListener('pointercancel', finishVolDrag);
    volPill.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });

    volSlider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        applySliderVolumePct(getDisplayedVolumePct() + 5);
        showControlsTemporarily();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        applySliderVolumePct(getDisplayedVolumePct() - 5);
        showControlsTemporarily();
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        e.stopPropagation();
        applySliderVolumePct(getDisplayedVolumePct() + 10);
        showControlsTemporarily();
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        e.stopPropagation();
        applySliderVolumePct(getDisplayedVolumePct() - 10);
        showControlsTemporarily();
      } else if (e.key === 'Home') {
        e.preventDefault();
        e.stopPropagation();
        applySliderVolumePct(0);
        showControlsTemporarily();
      } else if (e.key === 'End') {
        e.preventDefault();
        e.stopPropagation();
        applySliderVolumePct(100);
        showControlsTemporarily();
      }
    });

    settingsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (isSettingsOpen) {
        closeSettingsMenu();
      } else {
        openSettingsMenu();
      }
    });

    if (pipBtn) {
      pipBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeSettingsMenu();
        if (!pState.attached) attachInlineLikesVideo(video);
        try {
          if (document.pictureInPictureElement === video) {
            if (typeof document.exitPictureInPicture === 'function') {
              document.exitPictureInPicture().catch(() => {});
            }
          } else if (typeof video.requestPictureInPicture === 'function') {
            video.requestPictureInPicture().catch(() => {});
          }
        } catch (_) {}
      });
    }

    const toggleFullscreen = () => {
      try {
        const fsEl = getActiveFullscreenElement();
        if (
          fsEl &&
          (fsEl === wrap || fsEl === video || (typeof fsEl.contains === 'function' && fsEl.contains(video)))
        ) {
          const exitFn =
            document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen;
          if (typeof exitFn === 'function') {
            const pr = exitFn.call(document);
            if (pr && typeof pr.catch === 'function') pr.catch(() => {});
          }
          return;
        }
        if (!pState.attached) attachInlineLikesVideo(video);
        const fallbackVideoFs = () => {
          try {
            const vReq =
              video.requestFullscreen ||
              video.webkitRequestFullscreen ||
              video.mozRequestFullScreen;
            if (typeof vReq === 'function') {
              const pr2 = vReq.call(video);
              if (pr2 && typeof pr2.catch === 'function') pr2.catch(() => {});
            } else if (typeof video.webkitEnterFullscreen === 'function') {
              video.webkitEnterFullscreen();
            }
          } catch (_) {}
        };
        const reqFn =
          wrap.requestFullscreen || wrap.webkitRequestFullscreen || wrap.mozRequestFullScreen;
        if (typeof reqFn === 'function') {
          const pr = reqFn.call(wrap);
          if (pr && typeof pr.catch === 'function') {
            pr.catch(fallbackVideoFs);
          }
        } else {
          fallbackVideoFs();
        }
      } catch (_) {}
    };

    wrap.addEventListener('dblclick', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('.xenh-plikes-vbar')) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      closeSettingsMenu();
      toggleFullscreen();
    });

    fsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeSettingsMenu();
      toggleFullscreen();
      showControlsTemporarily();
    });

    // Seekbar hover time tooltip + click & drag scrubbing
    const updateSeekPreview = (clientX) => {
      const dur =
        Number.isFinite(video.duration) && video.duration > 0 ? video.duration : pState.durationSec || 0;
      const rect = progTrack.getBoundingClientRect ? progTrack.getBoundingClientRect() : null;
      if (!rect || rect.width <= 0 || dur <= 0) {
        progTip.classList.remove('has-time');
        return;
      }
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const clampedLeft = Math.max(8, Math.min(92, frac * 100));
      progTip.textContent = formatInlineVideoDuration(frac * dur);
      progTip.style.left = `${clampedLeft}%`;
      progTip.classList.add('has-time');
    };

    const seekByClientX = (clientX) => {
      const rect = progTrack.getBoundingClientRect ? progTrack.getBoundingClientRect() : null;
      if (!rect || rect.width <= 0) return;
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      syncProgressUi(frac);
      updateSeekPreview(clientX);
      if (!pState.attached) attachInlineLikesVideo(video);
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : pState.durationSec || 0;
      if (Number.isFinite(video.duration) && video.duration > 0) {
        try {
          video.currentTime = frac * video.duration;
        } catch (_) {}
      } else if (dur > 0) {
        pState.pendingRestoreTime = frac * dur;
      }
    };

    progWrap.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      closeSettingsMenu();
      isSeeking = true;
      wrap.classList.add('is-seeking');
      clearHideCtrlTimer();
      try {
        if (typeof progWrap.setPointerCapture === 'function') {
          progWrap.setPointerCapture(e.pointerId);
        }
      } catch (_) {}
      seekByClientX(e.clientX);
    });
    progWrap.addEventListener('pointermove', (e) => {
      if (isSeeking) {
        e.preventDefault();
        seekByClientX(e.clientX);
      } else {
        updateSeekPreview(e.clientX);
      }
    });
    progWrap.addEventListener('pointerleave', () => {
      if (!isSeeking) {
        progTip.classList.remove('has-time');
      }
    });
    const finishSeek = (e) => {
      if (!isSeeking) return;
      isSeeking = false;
      wrap.classList.remove('is-seeking');
      progTip.classList.remove('has-time');
      try {
        if (e && typeof progWrap.releasePointerCapture === 'function') {
          progWrap.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
      scheduleHideControls();
    };
    progWrap.addEventListener('pointerup', finishSeek);
    progWrap.addEventListener('pointercancel', finishSeek);

    // Hover & mouse-move reveal
    wrap.addEventListener('mousemove', showControlsTemporarily);
    wrap.addEventListener('mouseenter', showControlsTemporarily);
    wrap.addEventListener('mouseleave', () => {
      isHoveringBar = false;
      clearHideCtrlTimer();
      if (!isSeeking && !isAdjustingVolume && !isSettingsOpen) {
        wrap.classList.remove('is-controls-visible');
      }
    });

    // Keyboard shortcuts when player is focused or in fullscreen
    wrap.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'BUTTON' || tag === 'A' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }
      if (e.key === ' ' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        e.stopPropagation();
        togglePlayPause();
        showControlsTemporarily();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        e.stopPropagation();
        toggleMute();
        showControlsTemporarily();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        e.stopPropagation();
        toggleFullscreen();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        if (!pState.attached) attachInlineLikesVideo(video);
        const delta = e.key === 'ArrowRight' ? 5 : -5;
        if (Number.isFinite(video.duration) && video.duration > 0) {
          try {
            video.currentTime = Math.max(0, Math.min(video.duration, (Number(video.currentTime) || 0) + delta));
          } catch (_) {}
        }
        showControlsTemporarily();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        applySliderVolumePct(getDisplayedVolumePct() + (e.key === 'ArrowUp' ? 5 : -5));
        showControlsTemporarily();
      }
    });

    // Media events
    video.addEventListener('loadedmetadata', () => {
      applySyncedVolumeToLikesVideo(video);
      if (Number.isFinite(video.duration) && video.duration > 0) {
        pState.durationSec = video.duration;
      }
      if (!aspect && isSingle && video.videoWidth > 0 && video.videoHeight > 0) {
        const dynAspect = video.videoWidth / video.videoHeight;
        cell.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
        if (dynAspect <= 1) {
          const estW = Math.max(160, Math.round(510 * dynAspect));
          grid.classList.remove('is-wide-video');
          cell.style.width = `${estW}px`;
          cell.style.maxWidth = '100%';
          wrap.classList.toggle('is-compact', estW < 252);
        } else {
          wrap.classList.remove('is-compact');
        }
      }
      if (pState.pendingRestoreTime > 0 && Number.isFinite(video.duration) && video.duration > 0) {
        const targetT = Math.min(pState.pendingRestoreTime, Math.max(0, video.duration - 0.5));
        pState.pendingRestoreTime = 0;
        try {
          video.currentTime = targetT;
        } catch (_) {}
      }
      syncUi();
    });
    video.addEventListener('loadeddata', () => {
      wrap.classList.add('is-ready');
      wrap.classList.remove('is-loading');
      syncUi();
    });
    video.addEventListener('canplay', () => {
      wrap.classList.add('is-ready');
      wrap.classList.remove('is-loading');
    });
    video.addEventListener('playing', () => {
      wrap.classList.add('is-playing', 'is-ready');
      wrap.classList.remove('is-loading');
      pState.lastActiveAt = Date.now();
      syncUi();
      scheduleHideControls();
    });
    video.addEventListener('waiting', () => {
      if (!video.paused) wrap.classList.add('is-loading');
    });
    video.addEventListener('play', () => {
      applySyncedVolumeToLikesVideo(video);
      wrap.classList.add('is-playing');
      syncUi();
    });
    video.addEventListener('pause', () => {
      wrap.classList.remove('is-playing', 'is-loading');
      clearHideCtrlTimer();
      syncUi();
    });
    video.addEventListener('timeupdate', () => {
      if (!isSeeking) syncProgressUi();
    });
    video.addEventListener('progress', () => {
      if (!isSeeking) syncProgressUi();
    });
    video.addEventListener('durationchange', () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        pState.durationSec = video.duration;
      }
      syncProgressUi();
    });
    video.addEventListener('volumechange', syncVolumeUi);
    video.addEventListener('ratechange', syncUi);
    video.addEventListener('error', () => {
      if (!pState.attached || !video.getAttribute('src')) return;
      wrap.classList.remove('is-loading', 'is-playing');
      syncUi();
    });

    syncUi();
    cell.appendChild(wrap);
    registerInlineLikesVideo(video);
    return video;
  }

  function renderInlineLikesTweetCard(model, onSpaNavigate) {
    const card = document.createElement('article');
    card.className = 'xenh-plikes-card';
    card.setAttribute('data-xenh-plike-id', model.tweetId);

    const openTweetDetail = () => {
      state.inlineLikes.savedScrollY = window.scrollY || 0;
      state.inlineLikes.needsScrollRestore = true;
      onSpaNavigate(model.tweetPath);
    };

    card.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (
        e.target &&
        e.target.closest &&
        e.target.closest('a, button, video, .xenh-plikes-vplayer, .xenh-plikes-quote')
      ) {
        return;
      }
      try {
        const sel = window.getSelection ? String(window.getSelection()) : '';
        if (sel.trim()) return;
      } catch (_) {}
      openTweetDetail();
    });

    if (model.retweetedBy) {
      const rtBanner = document.createElement('div');
      rtBanner.className = 'xenh-plikes-rt-banner';
      rtBanner.appendChild(createSvgIcon(ICONS.retweet, '14px'));
      const rtText = document.createElement('span');
      appendTextWithTwemoji(rtText, t('likes_reposted_by', { name: model.retweetedBy }));
      rtBanner.appendChild(rtText);
      card.appendChild(rtBanner);
    }

    const row = document.createElement('div');
    row.className = 'xenh-plikes-row';

    const profileHref = model.screenName ? `/${model.screenName}` : model.tweetPath;
    const avatarLink = document.createElement('a');
    avatarLink.className = 'xenh-plikes-avatar-link';
    avatarLink.href = profileHref;
    avatarLink.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      state.inlineLikes.savedScrollY = window.scrollY || 0;
      state.inlineLikes.needsScrollRestore = true;
      onSpaNavigate(profileHref);
    });
    if (model.avatar) {
      const avImg = document.createElement('img');
      avImg.className = 'xenh-plikes-avatar';
      avImg.src = model.avatar;
      avImg.alt = model.name;
      avImg.loading = 'lazy';
      avatarLink.appendChild(avImg);
    } else {
      avatarLink.textContent = (model.name || '?').slice(0, 1).toUpperCase();
    }
    row.appendChild(avatarLink);

    const main = document.createElement('div');
    main.className = 'xenh-plikes-main';

    // Header: name + verified + @handle + · + time
    const head = document.createElement('div');
    head.className = 'xenh-plikes-head';

    const nameLink = document.createElement('a');
    nameLink.className = 'xenh-plikes-name';
    nameLink.href = profileHref;
    appendTextWithTwemoji(nameLink, model.name);
    nameLink.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      state.inlineLikes.savedScrollY = window.scrollY || 0;
      state.inlineLikes.needsScrollRestore = true;
      onSpaNavigate(profileHref);
    });
    head.appendChild(nameLink);

    if (model.verified) {
      const vBadge = document.createElement('span');
      vBadge.className =
        'xenh-plikes-verified' +
        (model.verifiedType === 'Business'
          ? ' is-gold'
          : model.verifiedType === 'Government'
            ? ' is-gray'
            : '');
      vBadge.appendChild(createSvgIcon(ICONS.verified, '18.75px'));
      head.appendChild(vBadge);
    }

    if (model.screenName) {
      const handleLink = document.createElement('a');
      handleLink.className = 'xenh-plikes-handle';
      handleLink.href = profileHref;
      handleLink.textContent = `@${model.screenName}`;
      handleLink.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        state.inlineLikes.savedScrollY = window.scrollY || 0;
        state.inlineLikes.needsScrollRestore = true;
        onSpaNavigate(profileHref);
      });
      head.appendChild(handleLink);
    }

    const timeInfo = formatTweetRelativeTime(model.createdAt);
    if (timeInfo.shortText) {
      const dot = document.createElement('span');
      dot.className = 'xenh-plikes-dot';
      dot.textContent = '·';
      head.appendChild(dot);

      const timeLink = document.createElement('a');
      timeLink.className = 'xenh-plikes-time';
      timeLink.href = model.tweetPath;
      timeLink.textContent = timeInfo.shortText;
      if (timeInfo.fullText) timeLink.title = timeInfo.fullText;
      timeLink.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        openTweetDetail();
      });
      head.appendChild(timeLink);
    }
    main.appendChild(head);

    if (model.inReplyToScreenName) {
      const repLine = document.createElement('div');
      repLine.className = 'xenh-plikes-replying';
      repLine.appendChild(document.createTextNode(t('likes_replying_to')));
      const repA = document.createElement('a');
      repA.href = `/${model.inReplyToScreenName}`;
      repA.textContent = `@${model.inReplyToScreenName}`;
      repA.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        onSpaNavigate(`/${model.inReplyToScreenName}`);
      });
      repLine.appendChild(repA);
      main.appendChild(repLine);
    }

    // Tweet body text
    const textEl = document.createElement('div');
    textEl.className = 'xenh-plikes-text';
    if (appendRichTweetText(textEl, model, onSpaNavigate)) {
      main.appendChild(textEl);
    }

    // Media (photos / videos / animated GIFs)
    if (model.media.length > 0) {
      const photosOnly = model.media.filter((m) => m.type === 'photo');
      const mediaSlice = model.media.slice(0, 4);
      const isSingle = mediaSlice.length === 1;
      const grid = document.createElement('div');
      const countClass = `count-${mediaSlice.length}`;
      grid.className = `xenh-plikes-media-grid ${countClass}`;

      mediaSlice.forEach((m) => {
        const cell = document.createElement('div');
        cell.className = 'xenh-plikes-media-cell';
        const aspect = m.width > 0 && m.height > 0 ? m.width / m.height : 0;

        if (m.type === 'photo') {
          const img = document.createElement('img');
          img.className = 'xenh-plikes-media-img';
          img.src = state.config.forceMaxMediaQuality ? m.displayUrl : m.poster;
          img.alt = m.alt || '';
          img.loading = 'lazy';
          if (isSingle) {
            if (aspect > 0 && aspect < 0.75) {
              // Tall portrait (e.g. 9:16 or long strip): match native X 3:4 portrait clamp
              cell.classList.add('is-tall-portrait');
              if (m.focusPos) img.style.objectPosition = m.focusPos;
            } else if (!aspect) {
              img.addEventListener(
                'load',
                () => {
                  if (img.naturalWidth > 0 && img.naturalHeight > 0 && img.naturalWidth / img.naturalHeight < 0.75) {
                    cell.classList.add('is-tall-portrait');
                  }
                },
                { once: true }
              );
            }
          }
          img.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const photoIdx = photosOnly.indexOf(m);
            openInlineLikesImageLightbox(photosOnly, Math.max(0, photoIdx), model);
          });
          cell.appendChild(img);
        } else {
          createInlineLikesVideoPlayer(m, { isSingle, aspect, grid, cell });
        }
        grid.appendChild(cell);
      });
      main.appendChild(grid);
    }

    // Quoted Tweet
    if (model.quotedTweet) {
      const qt = model.quotedTweet;
      const qBox = document.createElement('div');
      qBox.className = 'xenh-plikes-quote';
      qBox.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (e.target && e.target.closest && e.target.closest('a')) return;
        e.stopPropagation();
        state.inlineLikes.savedScrollY = window.scrollY || 0;
        state.inlineLikes.needsScrollRestore = true;
        onSpaNavigate(qt.tweetPath);
      });

      const qHead = document.createElement('div');
      qHead.className = 'xenh-plikes-quote-head';
      if (qt.avatar) {
        const qa = document.createElement('img');
        qa.className = 'xenh-plikes-quote-avatar';
        qa.src = qt.avatar;
        qa.alt = qt.name;
        qa.loading = 'lazy';
        qHead.appendChild(qa);
      }
      const qName = document.createElement('strong');
      appendTextWithTwemoji(qName, qt.name);
      qHead.appendChild(qName);
      if (qt.screenName) {
        const qH = document.createElement('span');
        qH.className = 'xenh-plikes-handle';
        qH.textContent = `@${qt.screenName}`;
        qHead.appendChild(qH);
      }
      const qtTime = formatTweetRelativeTime(qt.createdAt);
      if (qtTime.shortText) {
        const qT = document.createElement('span');
        qT.className = 'xenh-plikes-time';
        qT.textContent = `· ${qtTime.shortText}`;
        qHead.appendChild(qT);
      }
      qBox.appendChild(qHead);

      const qText = document.createElement('div');
      qText.className = 'xenh-plikes-quote-text';
      if (appendRichTweetText(qText, qt, onSpaNavigate)) {
        qBox.appendChild(qText);
      }
      if (qt.media.length > 0 && qt.media[0].poster) {
        const qThumb = document.createElement('img');
        qThumb.className = 'xenh-plikes-quote-thumb';
        qThumb.src = qt.media[0].poster;
        qThumb.loading = 'lazy';
        qBox.appendChild(qThumb);
      }
      main.appendChild(qBox);
    }

    // Link Card
    if (model.card && isSafeHttpUrl(model.card.url)) {
      const lc = document.createElement('a');
      lc.className = 'xenh-plikes-linkcard';
      lc.href = decodeBasicHtmlEntities(model.card.url);
      lc.target = '_blank';
      lc.rel = 'noopener noreferrer';
      lc.addEventListener('click', (e) => e.stopPropagation());
      if (model.card.imgUrl && isSafeHttpUrl(model.card.imgUrl)) {
        const lcImg = document.createElement('img');
        lcImg.className = 'xenh-plikes-linkcard-img';
        lcImg.src = model.card.imgUrl;
        lcImg.loading = 'lazy';
        lc.appendChild(lcImg);
      }
      const lcBody = document.createElement('div');
      lcBody.className = 'xenh-plikes-linkcard-body';
      if (model.card.domain) {
        const lcDom = document.createElement('div');
        lcDom.className = 'xenh-plikes-linkcard-domain';
        lcDom.textContent = decodeBasicHtmlEntities(model.card.domain);
        lcBody.appendChild(lcDom);
      }
      const lcTitle = document.createElement('div');
      lcTitle.className = 'xenh-plikes-linkcard-title';
      appendTextWithTwemoji(lcTitle, decodeBasicHtmlEntities(model.card.title));
      lcBody.appendChild(lcTitle);
      lc.appendChild(lcBody);
      main.appendChild(lc);
    }

    // Action bar (matches official X timeline [role="group"] slot layout & honors hiddenTweetButtons / enableCopyBtn / enableMediaDownloadBtn)
    const hiddenBtns = state.config.hiddenTweetButtons || {};
    const actions = document.createElement('div');
    actions.className = 'xenh-plikes-actions';
    actions.setAttribute('role', 'group');

    const appendCountSlot = (tbtnKey, btn) => {
      const slot = document.createElement('div');
      slot.className = 'xenh-plikes-act-slot';
      slot.setAttribute('data-xenh-tbtn', tbtnKey);
      slot.appendChild(btn);
      actions.appendChild(slot);
    };

    const actRight = document.createElement('div');
    actRight.className = 'xenh-plikes-act-right';

    if (!hiddenBtns.reply) {
      const replyBtn = document.createElement('button');
      replyBtn.type = 'button';
      replyBtn.className = 'xenh-plikes-act-btn has-count';
      replyBtn.setAttribute('aria-label', t('likes_view_replies'));
      replyBtn.setAttribute('data-xenh-tip', t('likes_view_replies'));
      const rIco = document.createElement('span');
      rIco.className = 'xenh-plikes-act-ico';
      rIco.appendChild(createSvgIcon(ICONS.reply, '18.75px'));
      replyBtn.appendChild(rIco);
      const rCnt = document.createElement('span');
      rCnt.className = 'xenh-plikes-act-count';
      rCnt.textContent = formatCompactNumber(model.replyCount);
      replyBtn.appendChild(rCnt);
      replyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openTweetDetail();
      });
      appendCountSlot('reply', replyBtn);
    }

    if (!hiddenBtns.retweet) {
      const rtBtn = document.createElement('button');
      rtBtn.type = 'button';
      rtBtn.className = `xenh-plikes-act-btn has-count is-retweet${model.retweeted ? ' is-retweeted' : ''}`;
      rtBtn.setAttribute('aria-label', t('likes_repost_btn'));
      rtBtn.setAttribute('data-xenh-tip', t('likes_view_post'));
      const rtIco = document.createElement('span');
      rtIco.className = 'xenh-plikes-act-ico';
      rtIco.appendChild(createSvgIcon(ICONS.retweet, '18.75px'));
      rtBtn.appendChild(rtIco);
      const rtCnt = document.createElement('span');
      rtCnt.className = 'xenh-plikes-act-count';
      rtCnt.textContent = formatCompactNumber(model.retweetCount);
      rtBtn.appendChild(rtCnt);
      rtBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openTweetDetail();
      });
      appendCountSlot('retweet', rtBtn);
    }

    if (!hiddenBtns.like) {
      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = `xenh-plikes-act-btn has-count is-like${model.favorited ? ' is-liked' : ''}`;
      const likeTip = model.favorited ? t('likes_unlike') : t('likes_like');
      likeBtn.setAttribute('aria-label', likeTip);
      likeBtn.setAttribute('data-xenh-tip', likeTip);
      const ico = document.createElement('span');
      ico.className = 'xenh-plikes-act-ico';
      ico.appendChild(createSvgIcon(model.favorited ? ICONS.heartFilled : ICONS.heart, '18.75px'));
      likeBtn.appendChild(ico);
      const lCnt = document.createElement('span');
      lCnt.className = 'xenh-plikes-act-count';
      lCnt.textContent = formatCompactNumber(model.favoriteCount);
      likeBtn.appendChild(lCnt);
      likeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleInlineTweetLike(model, likeBtn, lCnt);
      });
      appendCountSlot('like', likeBtn);
    }

    if (!hiddenBtns.views && model.viewsCount > 0) {
      const viewsBtn = document.createElement('button');
      viewsBtn.type = 'button';
      viewsBtn.className = 'xenh-plikes-act-btn has-count';
      viewsBtn.setAttribute('aria-label', t('likes_views_btn'));
      viewsBtn.setAttribute('data-xenh-tip', t('likes_views_btn'));
      const vIco = document.createElement('span');
      vIco.className = 'xenh-plikes-act-ico';
      vIco.appendChild(createSvgIcon(ICONS.views, '18.75px'));
      viewsBtn.appendChild(vIco);
      const vCnt = document.createElement('span');
      vCnt.className = 'xenh-plikes-act-count';
      vCnt.textContent = formatCompactNumber(model.viewsCount);
      viewsBtn.appendChild(vCnt);
      viewsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openTweetDetail();
      });
      appendCountSlot('views', viewsBtn);
    }

    if (!hiddenBtns.bookmark) {
      const bmBtn = document.createElement('button');
      bmBtn.type = 'button';
      bmBtn.className = `xenh-plikes-act-btn is-icon-only${model.bookmarked ? ' is-bookmarked' : ''}`;
      bmBtn.setAttribute('data-xenh-tbtn', 'bookmark');
      const bmTip = model.bookmarked ? t('likes_bm_del') : t('likes_bm_add');
      bmBtn.setAttribute('aria-label', bmTip);
      bmBtn.setAttribute('data-xenh-tip', bmTip);
      const bmIco = document.createElement('span');
      bmIco.className = 'xenh-plikes-act-ico';
      bmIco.appendChild(
        createSvgIcon(model.bookmarked ? ICONS.bookmarkFilled : ICONS.bookmark, '18.75px')
      );
      bmBtn.appendChild(bmIco);
      bmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleInlineTweetBookmark(model, bmBtn);
      });
      actRight.appendChild(bmBtn);
    }

    if (!hiddenBtns.share) {
      const shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'xenh-plikes-act-btn is-icon-only';
      shareBtn.setAttribute('data-xenh-tbtn', 'share');
      shareBtn.setAttribute('aria-haspopup', 'menu');
      shareBtn.setAttribute('aria-expanded', 'false');
      shareBtn.setAttribute('aria-label', t('tbtn_share'));
      shareBtn.setAttribute('data-xenh-tip', t('tbtn_share'));
      shareBtn.appendChild(createSvgIcon(ICONS.share, '18.75px'));
      shareBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideHoverTooltip();
        toggleInlineLikesShareMenu(shareBtn, model);
      });
      actRight.appendChild(shareBtn);
    }

    if (state.config.enableCopyBtn) {
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'xenh-plikes-act-btn is-icon-only';
      copyBtn.setAttribute('aria-label', t('copy_link'));
      copyBtn.setAttribute('data-xenh-tip', t('copy_tweet_link'));
      copyBtn.appendChild(createSvgIcon(ICONS.link, '18.75px'));
      let copyResetTimer = 0;
      copyBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        hideHoverTooltip();
        const cleanUrl = `https://x.com${model.tweetPath}`;
        const ok = await copyText(cleanUrl);
        if (ok) {
          copyBtn.classList.add('is-done');
          copyBtn.setAttribute('data-xenh-tip', t('copied'));
          copyBtn.replaceChildren(createSvgIcon(ICONS.check, '18.75px'));
          showToast(t('copied_tweet_link'));
          if (copyResetTimer) clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(() => {
            copyResetTimer = 0;
            if (!copyBtn.isConnected) return;
            copyBtn.classList.remove('is-done');
            copyBtn.setAttribute('data-xenh-tip', t('copy_tweet_link'));
            copyBtn.replaceChildren(createSvgIcon(ICONS.link, '18.75px'));
          }, 1600);
        }
      });
      actRight.appendChild(copyBtn);
    }

    if (state.config.enableMediaDownloadBtn && model.media.length > 0) {
      const dlItems = model.media
        .filter((m) => m.origUrl)
        .map((m) => ({
          url: m.origUrl,
          ext: m.ext || (m.type === 'photo' ? 'jpg' : 'mp4'),
          kind: m.type === 'photo' ? 'photo' : m.type === 'animated_gif' ? 'gif' : 'video',
        }));
      if (dlItems.length > 0) {
        const dlBundle = {
          items: dlItems,
          totalCount: dlItems.length,
          currentIndex: 0,
          tweetUrl: `https://x.com${model.tweetPath}`,
          info: { screenName: model.screenName, tweetId: model.tweetId },
        };
        const dlBtn = document.createElement('button');
        dlBtn.type = 'button';
        dlBtn.className = 'xenh-plikes-act-btn is-icon-only';
        applyDownloadButtonIdleState(dlBtn, dlBundle, '18.75px');
        dlBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          hideHoverTooltip();
          if (dlBtn.classList.contains('xenh-busy')) return;
          runMediaDownload(dlBtn, dlBundle, '18.75px');
        });
        actRight.appendChild(dlBtn);
      }
    }

    if (actRight.children.length > 0) actions.appendChild(actRight);

    if (actions.children.length > 0) main.appendChild(actions);
    row.appendChild(main);
    card.appendChild(row);
    return card;
  }

  let activeLikesShareMenuCleanup = null;
  let activeLikesShareMenuAnchor = null;

  function closeInlineLikesShareMenu() {
    const existing = document.getElementById('xenh-plikes-share-menu');
    if (existing) existing.remove();
    if (activeLikesShareMenuAnchor) {
      try {
        activeLikesShareMenuAnchor.setAttribute('aria-expanded', 'false');
      } catch (_) {}
      activeLikesShareMenuAnchor = null;
    }
    if (typeof activeLikesShareMenuCleanup === 'function') {
      try {
        activeLikesShareMenuCleanup();
      } catch (_) {}
      activeLikesShareMenuCleanup = null;
    }
  }

  function toggleInlineLikesShareMenu(anchorBtn, model) {
    const wasSame = activeLikesShareMenuAnchor === anchorBtn && Boolean(document.getElementById('xenh-plikes-share-menu'));
    closeInlineLikesShareMenu();
    if (wasSame || !anchorBtn || !model) return;

    const cleanUrl = `https://x.com${model.tweetPath}`;
    const theme = getThemePalette();
    const feedEl = document.getElementById('xenh-profile-likes-feed');
    const menu = document.createElement('div');
    menu.id = 'xenh-plikes-share-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('data-xenh-own', '1');
    if (theme.mode === 'light') menu.classList.add('is-light');

    const sampledBg = (() => {
      try {
        const bg = getComputedStyle(document.body).backgroundColor || '';
        if (isNonTransparentBg(bg)) return bg;
      } catch (_) {}
      return theme.bg;
    })();
    menu.style.setProperty('--xenh-menu-bg', sampledBg);
    menu.style.setProperty(
      '--xenh-border',
      (feedEl && feedEl.style.getPropertyValue('--xenh-border')) || theme.border
    );
    menu.style.setProperty(
      '--xenh-text',
      (feedEl && feedEl.style.getPropertyValue('--xenh-text')) || theme.text
    );
    menu.style.setProperty(
      '--xenh-hover',
      (feedEl && feedEl.style.getPropertyValue('--xenh-hover')) || theme.hover
    );

    const addItem = (iconPath, label, onSelect) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'xenh-plikes-share-item';
      item.setAttribute('role', 'menuitem');
      item.appendChild(createSvgIcon(iconPath, '18.75px'));
      const txt = document.createElement('span');
      txt.textContent = label;
      item.appendChild(txt);
      item.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeInlineLikesShareMenu();
        onSelect();
      });
      menu.appendChild(item);
    };

    addItem(ICONS.link, t('copy_link'), async () => {
      const ok = await copyText(cleanUrl);
      if (ok) showToast(t('copied_tweet_link'));
      else showToast(t('copy_perm_fail'));
    });

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      addItem(ICONS.share, t('likes_share_via'), () => {
        try {
          const p = navigator.share({ url: cleanUrl });
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      });
    }

    addItem(ICONS.externalLink, t('likes_open_new_tab'), () => {
      if (isSafeHttpUrl(cleanUrl)) window.open(cleanUrl, '_blank', 'noopener,noreferrer');
    });

    menu.style.visibility = 'hidden';
    document.body.appendChild(menu);

    const rect = anchorBtn.getBoundingClientRect();
    const mw = menu.offsetWidth || 210;
    const mh = menu.offsetHeight || 100;
    const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    const vh = window.innerHeight || document.documentElement.clientHeight || 720;
    let left = rect.right - mw;
    if (left < 8) left = Math.min(rect.left, Math.max(8, vw - mw - 8));
    if (left + mw > vw - 8) left = Math.max(8, vw - mw - 8);
    let top = rect.bottom + 6;
    if (top + mh > vh - 8 && rect.top - mh - 6 >= 8) {
      top = rect.top - mh - 6;
    }
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.style.visibility = 'visible';

    anchorBtn.setAttribute('aria-expanded', 'true');
    activeLikesShareMenuAnchor = anchorBtn;

    const onOutsidePointer = (ev) => {
      if (menu.contains(ev.target) || anchorBtn.contains(ev.target)) return;
      closeInlineLikesShareMenu();
    };
    const onKeyDown = (ev) => {
      if (ev.key === 'Escape') closeInlineLikesShareMenu();
    };
    const onScrollOrResize = () => closeInlineLikesShareMenu();

    document.addEventListener('pointerdown', onOutsidePointer, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    activeLikesShareMenuCleanup = () => {
      document.removeEventListener('pointerdown', onOutsidePointer, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }

  function findProfileTimelineSection(primary, tablist) {
    if (!primary) return null;
    const sections = Array.from(primary.querySelectorAll('section'));
    for (const sec of sections) {
      if (sec.id === 'xenh-profile-likes-feed' || sec.closest('#xenh-profile-likes-feed')) continue;
      if (tablist && (sec.contains(tablist) || tablist.contains(sec))) continue;
      if (tablist && typeof tablist.compareDocumentPosition === 'function') {
        const pos = tablist.compareDocumentPosition(sec);
        if (!(pos & 4)) continue; // Node.DOCUMENT_POSITION_FOLLOWING = 4
      }
      return sec;
    }
    return null;
  }

  function applyThemeVarsToInlineLikesFeed(feedEl, tablist) {
    const theme = getThemePalette();
    let borderColor = theme.border;
    let textColor = theme.text;
    let mutedColor = theme.muted;
    const isUsableColor = (c) => Boolean(c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent');
    const getColorLuma = (c) => {
      const m = String(c || '').match(/\d+/g);
      if (!m || m.length < 3) return -1;
      return 0.299 * Number(m[0]) + 0.587 * Number(m[1]) + 0.114 * Number(m[2]);
    };
    const isHighContrastText = (c) => {
      if (!isUsableColor(c)) return false;
      const luma = getColorLuma(c);
      if (luma < 0) return false;
      return theme.mode === 'light' ? luma <= 95 : luma >= 180;
    };
    const isBalancedMuted = (c) => {
      if (!isUsableColor(c)) return false;
      const luma = getColorLuma(c);
      if (luma < 0) return false;
      return theme.mode === 'light' ? luma >= 45 && luma <= 165 : luma >= 85 && luma <= 210;
    };
    try {
      const borderCandidates = [tablist, tablist && tablist.closest && tablist.closest('nav')];
      for (const el of borderCandidates) {
        if (!el) continue;
        const cs = getComputedStyle(el);
        if (
          cs.borderBottomStyle &&
          cs.borderBottomStyle !== 'none' &&
          parseFloat(cs.borderBottomWidth) > 0 &&
          isNonTransparentBg(cs.borderBottomColor)
        ) {
          borderColor = cs.borderBottomColor;
          break;
        }
      }
      // Sample actual rendered colors from native X profile elements so custom themes / Dark Reader match seamlessly.
      // Note: never sample primary text from native [aria-selected="true"] tabs because .xenh-likes-view-active dims them.
      const primaryTextCandidates = [
        document.querySelector('[data-testid="primaryColumn"] h2[role="heading"] span'),
        document.querySelector('[data-testid="primaryColumn"] h2[role="heading"]'),
        document.querySelector('[data-testid="primaryColumn"] [data-testid="UserName"] span'),
        document.querySelector('article[data-testid="tweet"] [data-testid="tweetText"]'),
      ];
      for (const el of primaryTextCandidates) {
        if (!el) continue;
        const col = getComputedStyle(el).color || '';
        if (isHighContrastText(col)) {
          textColor = col;
          break;
        }
      }
      if (tablist) {
        const tabs = tablist.querySelectorAll('[role="tab"]');
        for (const tab of tabs) {
          if (
            tab.classList.contains('xenh-likes-tab-link') ||
            tab.classList.contains('xenh-media-tab-link') ||
            tab.getAttribute('aria-selected') === 'true'
          ) {
            continue;
          }
          const lbl = tab.querySelector('span') || tab;
          const col = getComputedStyle(lbl).color || '';
          if (isBalancedMuted(col)) {
            mutedColor = col;
            break;
          }
        }
      }
      const nativeGroup = document.querySelector('article[data-testid="tweet"] [role="group"]');
      if (nativeGroup) {
        const neutral =
          nativeGroup.querySelector('[data-testid="reply"]') ||
          nativeGroup.querySelector('[data-testid="bookmark"]') ||
          findShareButtonInGroup(nativeGroup);
        if (neutral) {
          const target = neutral.querySelector('svg') || neutral.firstElementChild || neutral;
          const col = getComputedStyle(target).color || '';
          if (isBalancedMuted(col)) mutedColor = col;
        }
      }
    } catch (_) {}

    const themeSig = `${theme.mode}|${borderColor}|${textColor}|${mutedColor}`;
    if (feedEl._xenhThemeSig === themeSig) return;
    feedEl._xenhThemeSig = themeSig;
    feedEl.style.setProperty('--xenh-border', borderColor);
    feedEl.style.setProperty('--xenh-text', textColor);
    feedEl.style.setProperty('--xenh-muted', mutedColor);
    feedEl.style.setProperty('--xenh-hover', theme.hover);
    feedEl.style.setProperty(
      '--xenh-card-hover',
      theme.mode === 'light' ? 'rgba(15, 20, 25, 0.03)' : 'rgba(231, 233, 234, 0.04)'
    );
  }

  function ensureInlineLikesFeedMounted(primary, tablist) {
    inlineLikesViewMounted = true;
    const nativeSec = findProfileTimelineSection(primary, tablist);
    if (nativeSec && nativeSec.getAttribute('data-xenh-likes-hidden-section') !== '1') {
      nativeSec.setAttribute('data-xenh-likes-hidden-section', '1');
    }

    let feedEl = document.getElementById('xenh-profile-likes-feed');
    if (!feedEl) {
      feedEl = document.createElement('div');
      feedEl.id = 'xenh-profile-likes-feed';
      feedEl.setAttribute('role', 'region');
      feedEl.setAttribute('aria-label', t('likes_like'));
    }
    applyThemeVarsToInlineLikesFeed(feedEl, tablist);

    if (nativeSec && nativeSec.parentElement) {
      if (feedEl.parentElement !== nativeSec.parentElement || nativeSec.nextSibling !== feedEl) {
        nativeSec.parentElement.insertBefore(feedEl, nativeSec.nextSibling);
      }
    } else if (!feedEl.isConnected) {
      const navHost = tablist ? tablist.closest('nav') || tablist : null;
      const anchor = navHost && navHost.parentElement ? navHost.parentElement : primary;
      anchor.appendChild(feedEl);
    }
    return feedEl;
  }

  function renderInlineLikesFeed(route, preResolved) {
    if (!isInlineLikesViewRequested()) return;
    ensureVideoVolumeSyncInstalled();
    refreshVideoVolumeFromNativeStorage();
    const primary =
      (preResolved && preResolved.primary) || getPrimaryColumn() || document.querySelector('main');
    if (!primary) return;
    const found =
      preResolved && preResolved.found !== undefined
        ? preResolved.found
        : route
          ? findProfileTablistForLikes(primary, route.handle)
          : null;
    const tablist = found ? found.tablist : null;
    const anchorLink = found ? found.repostsLink || found.origLikesLink || null : null;
    const feedEl = ensureInlineLikesFeedMounted(primary, tablist);
    if (!feedEl) return;

    const il = state.inlineLikes;
    const onSpaNavigate = (targetPath) => {
      navigateProfileMediaSpa(targetPath, tablist, anchorLink, route ? route.handle : '', {
        lockScroll: false,
      });
    };

    // Reuse list & footer containers for smooth incremental appends without flickering videos
    let listEl = feedEl.querySelector('.xenh-plikes-list');
    let footer = feedEl.querySelector('.xenh-plikes-footer');
    if (!listEl || !footer || feedEl.querySelector('.xenh-plikes-toolbar')) {
      unloadInlineLikesVideosIn(feedEl);
      feedEl.replaceChildren();
      listEl = document.createElement('div');
      listEl.className = 'xenh-plikes-list';
      footer = document.createElement('div');
      footer.className = 'xenh-plikes-footer';
      feedEl.appendChild(listEl);
      feedEl.appendChild(footer);
    }

    // Sync tweet cards incrementally (append only new items; rebuild on reset)
    const renderedCount = listEl.children.length;
    if (il.items.length < renderedCount || (renderedCount > 0 && listEl.firstElementChild?.getAttribute('data-xenh-plike-id') !== il.items[0]?.tweetId)) {
      unloadInlineLikesVideosIn(listEl);
      listEl.replaceChildren();
    }
    const startFrom = listEl.children.length;
    if (startFrom < il.items.length) {
      const frag = document.createDocumentFragment();
      for (let i = startFrom; i < il.items.length; i++) {
        frag.appendChild(renderInlineLikesTweetCard(il.items[i], onSpaNavigate));
      }
      listEl.appendChild(frag);
      scheduleInlineLikesPlaybackUpdate({ immediate: true });
    }

    // Restore scroll position after returning from a tweet detail page
    if (il.needsScrollRestore && il.items.length > 0 && il.savedScrollY > 0) {
      const targetY = il.savedScrollY;
      il.needsScrollRestore = false;
      requestAnimationFrame(() => {
        try {
          window.scrollTo(0, targetY);
        } catch (_) {}
      });
    }

    // Footer + infinite scroll observer (memoized so page passes don't reset spinner / lose clicks)
    const footerSig = [
      route ? route.handle : '',
      il.loading ? '1' : '0',
      il.error || '',
      il.reachedEnd ? '1' : '0',
      il.bottomCursor || '',
      il.items.length === 0 ? 'empty' : 'has',
      getActiveLocale(),
    ].join('|');
    if (footer._xenhFooterSig === footerSig) {
      return;
    }
    footer._xenhFooterSig = footerSig;

    disconnectInlineLikesObserver();
    footer.replaceChildren();

    if (il.loading) {
      const spinner = document.createElement('div');
      spinner.className = 'xenh-plikes-spinner';
      footer.appendChild(spinner);
      const txt = document.createElement('div');
      txt.textContent = t('likes_loading');
      footer.appendChild(txt);
    } else if (il.error) {
      const errMsg = document.createElement('div');
      errMsg.textContent = il.error;
      footer.appendChild(errMsg);

      const errActs = document.createElement('div');
      errActs.className = 'xenh-plikes-err-actions';

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'xenh-plikes-mini-btn';
      retryBtn.textContent = t('retry_btn');
      retryBtn.addEventListener('click', () => {
        if (route) fetchProfileLikesPage(route, { reset: il.items.length === 0 });
      });
      errActs.appendChild(retryBtn);

      const histLink = document.createElement('a');
      histLink.className = 'xenh-plikes-mini-btn';
      histLink.href = PROFILE_LIKES_HISTORY_URL;
      histLink.textContent = t('likes_open_hist');
      histLink.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onSpaNavigate(PROFILE_LIKES_HISTORY_URL);
      });
      errActs.appendChild(histLink);
      footer.appendChild(errActs);
    } else if (il.items.length === 0 && il.reachedEnd) {
      const empty = document.createElement('div');
      empty.textContent = t('likes_empty');
      footer.appendChild(empty);
    } else if (il.reachedEnd) {
      const endTxt = document.createElement('div');
      endTxt.textContent = t('likes_end');
      footer.appendChild(endTxt);
    } else if (il.bottomCursor) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'xenh-plikes-mini-btn';
      moreBtn.textContent = t('likes_load_more');
      moreBtn.addEventListener('click', () => {
        if (route) fetchProfileLikesPage(route, { reset: false });
      });
      footer.appendChild(moreBtn);

      if (typeof IntersectionObserver === 'function') {
        inlineLikesSentinelObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting && !il.loading && !il.reachedEnd && !il.error) {
                if (route) fetchProfileLikesPage(route, { reset: false });
                break;
              }
            }
          },
          { rootMargin: '420px 0px' }
        );
        inlineLikesSentinelObserver.observe(footer);
      }
    }
  }

  let pendingLikesExitTimer = 0;

  function cancelPendingLikesExitTimer() {
    if (pendingLikesExitTimer) {
      clearTimeout(pendingLikesExitTimer);
      pendingLikesExitTimer = 0;
    }
  }

  function deactivateInlineLikesView(tablist, { keepSectionHidden = false } = {}) {
    wasInlineLikesActive = false;
    if (!inlineLikesViewMounted) return;
    disconnectInlineLikesObserver();
    disconnectInlineLikesVideoObserver();
    closeInlineLikesImageLightbox();
    closeInlineLikesShareMenu();
    const feedEl = document.getElementById('xenh-profile-likes-feed');
    if (feedEl) feedEl.remove();
    if (!keepSectionHidden) {
      document.querySelectorAll('[data-xenh-likes-hidden-section="1"]').forEach((sec) => {
        sec.removeAttribute('data-xenh-likes-hidden-section');
      });
    }
    const tls = tablist ? [tablist] : Array.from(document.querySelectorAll('[role="tablist"]'));
    for (const tl of tls) {
      if (!tl) continue;
      tl.classList.remove('xenh-likes-view-active');
      tl.querySelectorAll('[data-xenh-muted-indicator="1"]').forEach((el) => {
        el.removeAttribute('data-xenh-muted-indicator');
      });
    }
    if (!keepSectionHidden) {
      inlineLikesViewMounted = false;
    }
  }

  let globalProfileLikesExitBound = false;

  function ensureProfileTablistExitForLikesBound() {
    if (globalProfileLikesExitBound) return;
    globalProfileLikesExitBound = true;
    window.addEventListener(
      'click',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (!isInlineLikesViewRequested()) return;
        const rawTarget = e.target;
        const target =
          rawTarget && rawTarget.nodeType === 1
            ? rawTarget
            : rawTarget && rawTarget.parentElement
              ? rawTarget.parentElement
              : null;
        if (!target || typeof target.closest !== 'function') return;
        if (target.closest('[data-xenh-likes-tab]')) return;

        const tablist = target.closest('[role="tablist"]');
        if (!tablist) return;
        // Only handle clicks inside the profile tablist that owns our Likes tab, never dialog tabs
        if (!tablist.querySelector('[data-xenh-likes-tab]')) return;
        const clickedTab =
          target.closest('[role="tab"]') ||
          (target.closest('a[href]') && target.closest('a[href]').querySelector('[role="tab"]'));
        if (!clickedTab) return;

        const a =
          clickedTab.tagName === 'A'
            ? clickedTab
            : clickedTab.querySelector('a[href]') || clickedTab.closest('a[href]');
        const href = a ? a.getAttribute('href') || '' : '';
        let sameUnderlyingRoute = false;
        if (href) {
          try {
            const clickedUrl = new URL(href, location.origin);
            const curBaseUrl = new URL(buildUrlWithInlineLikes(false), location.origin);
            const normPath = (p) => p.replace(/\/+$/, '').toLowerCase();
            if (
              normPath(clickedUrl.pathname) === normPath(curBaseUrl.pathname) &&
              clickedUrl.search === curBaseUrl.search
            ) {
              sameUnderlyingRoute = true;
            }
          } catch (_) {}
        }

        const isUnderlyingActiveTab =
          sameUnderlyingRoute || clickedTab.getAttribute('aria-selected') === 'true';

        if (isUnderlyingActiveTab) {
          // Clicking the already-underlying native tab (e.g. 转帖 on /user/reposts?xenh_tab=likes):
          // restore native section & strip ?xenh_tab=likes locally without waiting on X's router
          e.preventDefault();
          e.stopPropagation();
          deactivateInlineLikesView(tablist, { keepSectionHidden: false });
          setQuietHistoryUrl(buildUrlWithInlineLikes(false), 'replace');
          processProfileMediaTabs();
          processProfileLikesTab();
          return;
        }

        // Different tab clicked: remove inline feed now, keep old section hidden until X navigates
        deactivateInlineLikesView(tablist, { keepSectionHidden: true });
        cancelPendingLikesExitTimer();
        pendingLikesExitTimer = setTimeout(() => {
          pendingLikesExitTimer = 0;
          if (isInlineLikesViewRequested()) {
            // Safety net: never leave user stuck in Likes after clicking another tab
            setQuietHistoryUrl(buildUrlWithInlineLikes(false), 'replace');
          }
          deactivateInlineLikesView(null, { keepSectionHidden: false });
          processProfileMediaTabs();
          processProfileLikesTab();
        }, 40);
      },
      true
    );
  }

  function getProfileLikesLabel(tablist) {
    const manualLang = state.config && state.config.language;
    if (manualLang && manualLang !== 'auto') {
      if (manualLang === 'zh-CN') return '喜欢';
      if (manualLang === 'zh-TW') return '喜歡';
      if (manualLang === 'ja') return 'いいね';
      if (manualLang === 'ko') return '마음에 들어요';
      if (manualLang === 'es') return 'Me gusta';
      return 'Likes';
    }
    let siblingTexts = '';
    if (tablist) {
      const tabs = tablist.querySelectorAll(
        '[role="tab"]:not(.xenh-media-tab-link):not(.xenh-likes-tab-link)'
      );
      for (const tabEl of tabs) {
        siblingTexts += ' ' + (tabEl.textContent || '');
      }
    }
    if (/帖子|回复|转帖|精选/.test(siblingTexts)) return '喜欢';
    if (/貼文|回覆|轉發|轉貼|精選/.test(siblingTexts)) return '喜歡';
    if (/ポスト|返信|リポスト/.test(siblingTexts)) return 'いいね';
    if (/게시물|답글|재게시/.test(siblingTexts)) return '마음에 들어요';
    if (/Publicaciones|Respuestas|Destacados|Multimedia/i.test(siblingTexts)) return 'Me gusta';

    const lang = (
      (document.documentElement && document.documentElement.getAttribute('lang')) ||
      ''
    ).toLowerCase();
    if (lang.startsWith('zh-tw') || lang.startsWith('zh-hk') || lang.startsWith('zh-hant')) {
      return '喜歡';
    }
    if (lang.startsWith('zh')) return '喜欢';
    if (lang.startsWith('ja')) return 'いいね';
    if (lang.startsWith('ko')) return '마음에 들어요';
    if (lang.startsWith('es')) return 'Me gusta';
    return 'Likes';
  }

  function findTabDirectSlot(tablist, el) {
    if (!tablist || !el) return null;
    let slot = el;
    while (slot && slot.parentElement !== tablist) {
      slot = slot.parentElement;
    }
    return slot && slot.parentElement === tablist ? slot : null;
  }

  function findProfileTablistForLikes(primary, handle) {
    const tablists = primary.querySelectorAll('nav [role="tablist"], [role="tablist"]');
    const repostLabelRe = /^(转帖|轉發|轉貼|转推|轉推|リポスト|재게시|reposts?)$/i;
    const postsLabelRe = /^(帖子|貼文|全部|推文|ポスト|게시물|posts?|tweets?|all)$/i;
    const repliesLabelRe = /^(回复|回覆|返信|답글|replies)$/i;
    const mediaLabelRe = /^(媒体|媒體|视频|影片|照片|相片|メディア|미디어|media|videos?|photos?)$/i;
    for (const tablist of tablists) {
      const nativeTabs = tablist.querySelectorAll(
        '[role="tab"]:not(.xenh-media-tab-link):not(.xenh-likes-tab-link)'
      );
      let belongsToProfile = false;
      let repostsLink = null;
      let repliesLink = null;
      let mediaLink = null;
      let origLikesLink = null;

      for (const t of nativeTabs) {
        const a =
          t.tagName === 'A'
            ? t
            : t.querySelector('a[href]') || (t.closest && t.closest('a[href]'));
        const hrefPath = ((a && a.getAttribute('href')) || '').split('?')[0].toLowerCase();
        if (
          hrefPath === `/${handle}` ||
          hrefPath === `/${handle}/` ||
          hrefPath === `/${handle}/all` ||
          hrefPath === `/${handle}/with_replies` ||
          hrefPath === `/${handle}/reposts` ||
          hrefPath === `/${handle}/media` ||
          hrefPath === `/${handle}/highlights` ||
          hrefPath === `/${handle}/articles` ||
          hrefPath === `/${handle}/likes`
        ) {
          belongsToProfile = true;
        }
        if (hrefPath === `/${handle}/reposts` || hrefPath === `/${handle}/reposts/`) {
          repostsLink = t;
        } else if (hrefPath === `/${handle}/with_replies` || hrefPath === `/${handle}/with_replies/`) {
          repliesLink = t;
        } else if (hrefPath === `/${handle}/media` || hrefPath === `/${handle}/media/`) {
          mediaLink = t;
        } else if (hrefPath === `/${handle}/likes` || hrefPath === `/${handle}/likes/`) {
          origLikesLink = t;
        }
      }

      if (!belongsToProfile && nativeTabs.length >= 2) {
        let hasPosts = false;
        let hasSecondary = false;
        for (const t of nativeTabs) {
          const txt = (t.textContent || '').replace(/\s+/g, ' ').trim();
          if (postsLabelRe.test(txt)) hasPosts = true;
          if (repliesLabelRe.test(txt)) {
            hasSecondary = true;
            if (!repliesLink) repliesLink = t;
          } else if (repostLabelRe.test(txt)) {
            hasSecondary = true;
            if (!repostsLink) repostsLink = t;
          } else if (mediaLabelRe.test(txt)) {
            hasSecondary = true;
            if (!mediaLink) mediaLink = t;
          }
        }
        if (hasPosts && hasSecondary) belongsToProfile = true;
      }

      if (!belongsToProfile) continue;

      if (!repostsLink) {
        for (const t of nativeTabs) {
          const txt = (t.textContent || '').replace(/\s+/g, ' ').trim();
          if (repostLabelRe.test(txt)) {
            repostsLink = t;
            break;
          }
        }
      }

      return {
        tablist,
        repostsLink,
        repostsSlot: findTabDirectSlot(tablist, repostsLink),
        repliesSlot: findTabDirectSlot(tablist, repliesLink),
        origMediaSlot: findTabDirectSlot(tablist, mediaLink),
        origLikesLink,
        origLikesSlot: findTabDirectSlot(tablist, origLikesLink),
      };
    }
    return null;
  }

  function hasOwnProfileEditButton(primary) {
    if (!primary) return false;
    if (primary.querySelector('[data-testid="editProfileButton"]')) return true;
    const links = primary.querySelectorAll('a[href="/settings/profile"]');
    for (const a of links) {
      if (
        a.closest &&
        a.closest('article, [data-testid="UserDescription"], [data-testid="UserCell"], #xenh-profile-likes-feed')
      ) {
        continue;
      }
      return true;
    }
    return false;
  }

  function isOwnProfilePage(primary, route, tablist, anchorLink) {
    if (!route || !route.handle) return false;
    const myUid = getLoggedInUserId();
    if (myUid) {
      const rec = state.profileUserByHandle.get(route.handle);
      if (rec && rec.userId) {
        return String(rec.userId) === myUid;
      }
      const ctx = getCachedProfileTabContext(tablist, anchorLink, route.handle);
      if (ctx && ctx.userRec && ctx.userRec.userId) {
        return String(ctx.userRec.userId) === myUid;
      }
    }
    const myHandle = getLoggedInHandle();
    if (myHandle) {
      if (myHandle === route.handle) return true;
      return false;
    }
    // Fallback for narrow/mobile viewports where sidebar profile link isn't mounted
    if (hasOwnProfileEditButton(primary)) {
      return true;
    }
    return false;
  }

  function restoreProfileLikesTabInTablist(tablist) {
    if (!tablist) return;
    deactivateInlineLikesView(tablist);
    tablist.querySelectorAll('[data-xenh-likes-tab]').forEach((el) => el.remove());
    tablist.querySelectorAll('[data-xenh-likes-orig="1"]').forEach((el) => {
      el.removeAttribute('data-xenh-likes-orig');
    });
    if (tablist.dataset) {
      delete tablist.dataset.xenhLikesSig;
      delete tablist.dataset.xenhLikesFastSig;
    }
  }

  function restoreAllProfileLikesTab() {
    deactivateInlineLikesView(null);
    if (isInlineLikesViewRequested() && !state.config.restoreProfileLikesTab) {
      setQuietHistoryUrl(buildUrlWithInlineLikes(false), 'replace');
    }
    if (!profileLikesTabMayExist) return;
    profileLikesTabMayExist = false;
    document.querySelectorAll('[data-xenh-likes-tab]').forEach((el) => el.remove());
    document.querySelectorAll('[data-xenh-likes-orig="1"]').forEach((el) => {
      el.removeAttribute('data-xenh-likes-orig');
    });
    document.querySelectorAll('[role="tablist"]').forEach((tl) => {
      if (tl.dataset) {
        delete tl.dataset.xenhLikesSig;
        delete tl.dataset.xenhLikesFastSig;
      }
    });
  }

  function buildClonedProfileLikesTabSlot({
    label,
    targetUrl,
    isSelected,
    route,
    inactiveSlot,
    activeTpl,
    tablist,
    anchorLink,
    origLikesLink,
    hoverBg,
    theme,
  }) {
    const slot = inactiveSlot.cloneNode(true);
    slot._xenhOwn = true;
    slot.removeAttribute('data-xenh-media-orig');
    slot.removeAttribute('data-xenh-likes-orig');
    slot.removeAttribute('data-xenh-media-tab');
    slot.removeAttribute('data-xenh-media-handle');
    slot.setAttribute('data-xenh-likes-tab', '1');
    slot.setAttribute('data-xenh-likes-handle', route.handle);
    slot.setAttribute('data-xenh-own', '1');

    const link =
      slot.getAttribute('role') === 'tab' ? slot : slot.querySelector('[role="tab"], a');
    if (!link) return null;

    link.classList.remove('xenh-media-tab-link');
    link.classList.add('xenh-likes-tab-link', 'xenh-cloned-tab');
    link.setAttribute('role', 'tab');
    link.setAttribute('aria-selected', String(Boolean(isSelected)));
    link.setAttribute('tabindex', isSelected ? '0' : '-1');
    link.removeAttribute('aria-haspopup');
    link.removeAttribute('aria-expanded');
    if (link.tagName === 'A') {
      link.setAttribute('href', targetUrl);
    } else if (slot.tagName === 'A') {
      slot.setAttribute('href', targetUrl);
    } else {
      const innerA = link.querySelector('a[href]') || (link.closest && link.closest('a[href]'));
      if (innerA) innerA.setAttribute('href', targetUrl);
    }
    if (link.style && typeof link.style.removeProperty === 'function') {
      link.style.removeProperty('background-color');
    }
    link.style.setProperty('--xenh-tab-hover', hoverBg);

    link.querySelectorAll('svg').forEach((svg) => svg.remove());

    const textSpan = findLeafTextSpan(link);
    const { container, indicator } = findEmptyIndicatorSibling(textSpan, link);

    if (textSpan) {
      textSpan.textContent = label;
    } else {
      link.textContent = label;
    }

    if (isSelected) {
      if (activeTpl) {
        if (container && container !== link) {
          if (activeTpl.containerClassName) container.className = activeTpl.containerClassName;
          if (activeTpl.containerStyle) {
            container.setAttribute('style', activeTpl.containerStyle);
          } else {
            container.removeAttribute('style');
            if (activeTpl.computedActiveColor) {
              container.style.color = activeTpl.computedActiveColor;
            }
          }
        }
        if (textSpan) {
          if (activeTpl.spanClassName) textSpan.className = activeTpl.spanClassName;
          if (activeTpl.spanStyle) textSpan.setAttribute('style', activeTpl.spanStyle);
          else textSpan.removeAttribute('style');
        }
        if (activeTpl.indicatorTemplate) {
          const clonedBar = activeTpl.indicatorTemplate.cloneNode(true);
          if (indicator && indicator.parentElement) {
            indicator.parentElement.replaceChild(clonedBar, indicator);
          } else if (container) {
            container.appendChild(clonedBar);
          }
        } else if (container) {
          const fbBar = document.createElement('div');
          fbBar.className = 'xenh-media-tab-fallback-indicator';
          if (isNonTransparentBg(activeTpl.indicatorBg)) {
            fbBar.style.backgroundColor = activeTpl.indicatorBg;
          }
          if (indicator && indicator.parentElement) {
            indicator.parentElement.replaceChild(fbBar, indicator);
          } else {
            container.appendChild(fbBar);
          }
        }
      } else if (container) {
        if (theme && theme.text) container.style.color = theme.text;
        container.style.fontWeight = '700';
        const fbBar = document.createElement('div');
        fbBar.className = 'xenh-media-tab-fallback-indicator';
        if (indicator && indicator.parentElement) {
          indicator.parentElement.replaceChild(fbBar, indicator);
        } else {
          container.appendChild(fbBar);
        }
      }
    } else {
      const strayActiveBar = findActiveIndicatorInTab(link);
      if (strayActiveBar) {
        strayActiveBar.className = '';
        strayActiveBar.removeAttribute('style');
      }
    }

    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      if (origLikesLink) {
        const curRoute = parseProfileRoute();
        if (curRoute && curRoute.sub === 'likes') return;
        navigateProfileMediaSpa(`/${route.rawHandle}/likes`, tablist, anchorLink, route.handle, {
          lockScroll: true,
        });
        return;
      }

      if (isInlineLikesViewRequested()) {
        // Already in inline Likes view: clicking tab again refreshes smoothly if scrolled near top
        if ((window.scrollY || 0) < 120) {
          fetchProfileLikesPage(route, { reset: true });
        } else {
          try {
            tablist.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch (_) {}
        }
        return;
      }

      // Open inline Likes directly inside the profile page without triggering X's redirect
      cancelPendingLikesExitTimer();
      setQuietHistoryUrl(buildUrlWithInlineLikes(true), 'push');
      processProfileMediaTabs();
      processProfileLikesTab();
    });

    return slot;
  }

  function processProfileLikesTab() {
    if (!state.config.restoreProfileLikesTab) {
      restoreAllProfileLikesTab();
      return;
    }

    const route = parseProfileRoute();
    if (!route) {
      restoreAllProfileLikesTab();
      return;
    }
    const primary = getPrimaryColumn() || document.querySelector('main');
    if (!primary) {
      restoreAllProfileLikesTab();
      return;
    }

    const found = findProfileTablistForLikes(primary, route.handle);
    if (!found) {
      // Never leave observers/listeners/audio alive when navigating to a suspended/blocked/404 profile
      if (!isInlineLikesViewRequested() || route.handle !== state.inlineLikes.handle) {
        deactivateInlineLikesView(null);
      }
      return;
    }
    const {
      tablist,
      repostsLink,
      repostsSlot,
      repliesSlot,
      origMediaSlot,
      origLikesLink,
      origLikesSlot,
    } = found;

    // Clear stale handle's injected Likes tab if React reused the same tablist across profiles
    const existingInjected = Array.from(tablist.querySelectorAll('[data-xenh-likes-tab]'));
    if (
      existingInjected.length > 0 &&
      existingInjected.some((el) => el.getAttribute('data-xenh-likes-handle') !== route.handle)
    ) {
      restoreProfileLikesTabInTablist(tablist);
    }

    const anchorLink = repostsLink || origLikesLink || null;
    if (!isOwnProfilePage(primary, route, tablist, anchorLink)) {
      restoreProfileLikesTabInTablist(tablist);
      return;
    }

    // If native Likes tab already sits directly after Reposts, or no Reposts tab exists while native Likes is present, leave native DOM untouched
    if (repostsSlot) {
      if (origLikesSlot && repostsSlot.nextElementSibling === origLikesSlot) {
        restoreProfileLikesTabInTablist(tablist);
        return;
      }
    } else if (origLikesSlot) {
      restoreProfileLikesTabInTablist(tablist);
      return;
    }

    const fallbackSlot = repostsSlot || repliesSlot || origMediaSlot || tablist.firstElementChild;
    if (!fallbackSlot) return;

    ensureProfileTablistExitForLikesBound();

    const inlineActive = !origLikesLink && isInlineLikesViewRequested();
    const isSelected = Boolean(inlineActive || route.sub === 'likes');
    const label = getProfileLikesLabel(tablist);
    const targetUrl = origLikesLink ? `/${route.rawHandle}/likes` : buildUrlWithInlineLikes(true);
    const theme = getThemePalette();
    const currentSlots = Array.from(tablist.querySelectorAll('[data-xenh-likes-tab]'));
    const origOk = !origLikesSlot || origLikesSlot.getAttribute('data-xenh-likes-orig') === '1';
    const positionOk =
      currentSlots.length === 1 &&
      (!repostsSlot || repostsSlot.nextElementSibling === currentSlots[0]);
    const fastLikesSig = [
      route.handle,
      location.pathname,
      isSelected ? '1' : '0',
      inlineActive ? '1' : '0',
      label,
      theme.mode,
      repostsSlot ? '1' : '0',
      origLikesSlot ? '1' : '0',
      readQuickNativeActiveTabSig(tablist),
    ].join('|');

    if (
      !(
        tablist.dataset &&
        tablist.dataset.xenhLikesFastSig === fastLikesSig &&
        origOk &&
        positionOk
      )
    ) {
      const hoverBg =
        theme.mode === 'light'
          ? 'rgba(15, 20, 25, 0.1)'
          : theme.mode === 'dim'
            ? 'rgba(247, 249, 249, 0.1)'
            : 'rgba(231, 233, 234, 0.1)';
      const { inactiveSlot, activeTpl, templateSig } = captureNativeTabTemplates(
        tablist,
        origLikesLink || null,
        fallbackSlot
      );
      const renderSig = [
        route.handle,
        location.pathname,
        isSelected ? '1' : '0',
        inlineActive ? '1' : '0',
        label,
        theme.mode,
        templateSig,
        repostsSlot ? '1' : '0',
        origLikesSlot ? '1' : '0',
      ].join('|');

      if (
        !(
          tablist.dataset &&
          tablist.dataset.xenhLikesSig === renderSig &&
          origOk &&
          positionOk
        )
      ) {
        if (origLikesSlot) {
          origLikesSlot.setAttribute('data-xenh-likes-orig', '1');
        }
        profileLikesTabMayExist = true;

        currentSlots.forEach((el) => el.remove());

        const slot = buildClonedProfileLikesTabSlot({
          label,
          targetUrl,
          isSelected,
          route,
          inactiveSlot,
          activeTpl,
          tablist,
          anchorLink,
          origLikesLink,
          hoverBg,
          theme,
        });
        if (!slot) return;

        if (repostsSlot && repostsSlot.parentElement === tablist) {
          tablist.insertBefore(slot, repostsSlot.nextSibling);
        } else if (repliesSlot && repliesSlot.parentElement === tablist) {
          tablist.insertBefore(slot, repliesSlot.nextSibling);
        } else if (origMediaSlot && origMediaSlot.parentElement === tablist) {
          tablist.insertBefore(slot, origMediaSlot);
        } else {
          tablist.appendChild(slot);
        }

        if (tablist.dataset) {
          tablist.dataset.xenhLikesSig = renderSig;
        }
      }
      if (tablist.dataset) {
        tablist.dataset.xenhLikesFastSig = fastLikesSig;
      }
    }

    // Sync inline Likes feed & native tab muting state
    if (inlineActive) {
      const justEnteredLikes = !wasInlineLikesActive;
      wasInlineLikesActive = true;
      inlineLikesViewMounted = true;
      tablist.classList.add('xenh-likes-view-active');
      tablist.style.setProperty('--xenh-tab-muted-color', theme.muted);
      const nativeTabs = tablist.querySelectorAll(
        '[role="tab"]:not(.xenh-likes-tab-link)[aria-selected="true"]'
      );
      for (const nt of nativeTabs) {
        const ind = findActiveIndicatorInTab(nt);
        if (ind) ind.setAttribute('data-xenh-muted-indicator', '1');
      }

      const il = state.inlineLikes;
      const myUid = getLoggedInUserId();
      const now = Date.now();
      const inCooldown = Number(il.rateLimitedUntil) > now;
      const needInitialLoad =
        il.accountUid !== myUid ||
        il.handle !== route.handle ||
        (il.items.length === 0 && !il.loading && !il.error && !il.reachedEnd && !inCooldown);
      // Only auto-refresh stale Likes on re-entering the tab, never wiping the feed mid-read or
      // looping on failed requests.
      const staleOnEnter =
        justEnteredLikes &&
        !il.loading &&
        !il.needsScrollRestore &&
        !inCooldown &&
        il.loadedAt > 0 &&
        now - il.loadedAt > 10 * 60_000 &&
        (!il.lastAttemptAt || now - il.lastAttemptAt > 30_000);
      if (needInitialLoad || staleOnEnter) {
        fetchProfileLikesPage(route, { reset: true });
      } else {
        renderInlineLikesFeed(route, { primary, found });
      }
    } else {
      deactivateInlineLikesView(tablist);
    }
  }

  // =========================================================================
  // 7. Extensible Control Panel (Declarative Tab & Setting Registry)
  // =========================================================================
  // Adding new features in the future only requires adding an entry to PANEL_TABS!
  const PANEL_TABS = [
    {
      id: 'tweets',
      labelKey: 'tab_tweets',
      icon: ICONS.tweets,
      sections: [
        {
          titleKey: 'sec_action_bar',
          items: [
            {
              type: 'toggle',
              key: 'enableCopyBtn',
              titleKey: 'set_enableCopyBtn_t',
              descKey: 'set_enableCopyBtn_d',
            },
            {
              type: 'toggle',
              key: 'enableMediaDownloadBtn',
              titleKey: 'set_enableMediaDownloadBtn_t',
              descKey: 'set_enableMediaDownloadBtn_d',
            },
            {
              type: 'toggle',
              key: 'enableQuickBlockBtn',
              titleKey: 'set_enableQuickBlockBtn_t',
              descKey: 'set_enableQuickBlockBtn_d',
            },
            {
              type: 'toggle',
              key: 'hideBlockedTweetsInDom',
              titleKey: 'set_hideBlockedTweetsInDom_t',
              descKey: 'set_hideBlockedTweetsInDom_d',
            },
          ],
        },
        {
          titleKey: 'sec_media_content',
          items: [
            {
              type: 'toggle',
              key: 'forceMaxMediaQuality',
              titleKey: 'set_forceMaxMediaQuality_t',
              descKey: 'set_forceMaxMediaQuality_d',
            },
            {
              type: 'toggle',
              key: 'autoShowSensitiveContent',
              titleKey: 'set_autoShowSensitiveContent_t',
              descKey: 'set_autoShowSensitiveContent_d',
            },
          ],
        },
      ],
    },
    {
      id: 'sidebar',
      labelKey: 'tab_sidebar',
      icon: ICONS.sparkle,
      sections: [
        {
          titleKey: 'sec_entry_display',
          customRenderer: renderHideNavEntrySection,
        },
        {
          titleKey: 'sec_hide_tweet_btns',
          customRenderer: renderTweetButtonsFilterSection,
        },
        {
          titleKey: 'sec_hide_left_nav',
          customRenderer: renderSidebarFilterSection,
        },
        {
          titleKey: 'sec_profile_trend_ads',
          items: [
            {
              type: 'toggle',
              key: 'hideProfileVerifyUpsell',
              titleKey: 'set_hideProfileVerifyUpsell_t',
              descKey: 'set_hideProfileVerifyUpsell_d',
            },
            {
              type: 'toggle',
              key: 'hideWhatsHappeningAds',
              titleKey: 'set_hideWhatsHappeningAds_t',
              descKey: 'set_hideWhatsHappeningAds_d',
            },
          ],
        },
        {
          titleKey: 'sec_hide_right_sidebar',
          customRenderer: renderRightSidebarFilterSection,
        },
      ],
    },
    {
      id: 'profile',
      labelKey: 'tab_profile',
      icon: ICONS.profile,
      sections: [
        {
          titleKey: 'sec_profile_tabs',
          items: [
            {
              type: 'toggle',
              key: 'expandProfileMediaTabs',
              titleKey: 'set_expandProfileMediaTabs_t',
              descKey: 'set_expandProfileMediaTabs_d',
            },
            {
              type: 'toggle',
              key: 'restoreProfileLikesTab',
              titleKey: 'set_restoreProfileLikesTab_t',
              descKey: 'set_restoreProfileLikesTab_d',
            },
            {
              type: 'toggle',
              key: 'profileLikesAutoplayVideos',
              titleKey: 'set_profileLikesAutoplayVideos_t',
              descKey: 'set_profileLikesAutoplayVideos_d',
            },
          ],
        },
      ],
    },
    {
      id: 'follows',
      labelKey: 'tab_follows',
      icon: ICONS.users,
      sections: [
        {
          titleKey: 'sec_follow_pages',
          items: [
            {
              type: 'toggle',
              key: 'enableFullListFix',
              titleKey: 'set_enableFullListFix_t',
              descKey: 'set_enableFullListFix_d',
            },
            {
              type: 'toggle',
              key: 'enableFollowFilterBar',
              titleKey: 'set_enableFollowFilterBar_t',
              descKey: 'set_enableFollowFilterBar_d',
            },
            {
              type: 'toggle',
              key: 'hideFollowing',
              titleKey: 'set_hideFollowing_t',
              descKey: 'set_hideFollowing_d',
            },
          ],
        },
      ],
    },
    {
      id: 'ads',
      labelKey: 'tab_ads',
      icon: ICONS.shield,
      sections: [
        {
          titleKey: 'sec_auto_block',
          items: [
            {
              type: 'toggle',
              key: 'autoBlockUnfollowedAds',
              titleKey: 'set_autoBlockUnfollowedAds_t',
              badgeKey: 'badge_auto_action',
              descKey: 'set_autoBlockUnfollowedAds_d',
            },
            {
              type: 'toggle',
              key: 'showAutoBlockToast',
              titleKey: 'set_showAutoBlockToast_t',
              descKey: 'set_showAutoBlockToast_d',
            },
          ],
        },
        {
          titleKey: 'sec_cross_account_sync',
          items: [
            {
              type: 'toggle',
              key: 'syncAdBlocksAcrossAccounts',
              titleKey: 'set_syncAdBlocksAcrossAccounts_t',
              badgeKey: 'badge_batch_action',
              descKey: 'set_syncAdBlocksAcrossAccounts_d',
            },
            {
              type: 'toggle',
              key: 'syncSkipFollowing',
              titleKey: 'set_syncSkipFollowing_t',
              descKey: 'set_syncSkipFollowing_d',
            },
          ],
        },
        {
          titleKey: 'sec_shared_pool',
          customRenderer: renderMultiAccountSyncSection,
        },
        {
          titleKey: 'sec_block_history',
          customRenderer: renderBlockHistorySection,
        },
      ],
    },
    {
      id: 'ratelimit',
      labelKey: 'tab_ratelimit',
      icon: ICONS.clock,
      sections: [
        {
          titleKey: 'sec_auto_retry',
          items: [
            {
              type: 'toggle',
              key: 'enableRateLimitAutoRetry',
              titleKey: 'set_enableRateLimitAutoRetry_t',
              badgeKey: 'badge_account_isolated',
              descKey: 'set_enableRateLimitAutoRetry_d',
            },
            {
              type: 'toggle',
              key: 'retryFollowOnRateLimit',
              titleKey: 'set_retryFollowOnRateLimit_t',
              descKey: 'set_retryFollowOnRateLimit_d',
            },
            {
              type: 'toggle',
              key: 'retryBlockOnRateLimit',
              titleKey: 'set_retryBlockOnRateLimit_t',
              descKey: 'set_retryBlockOnRateLimit_d',
            },
            {
              type: 'toggle',
              key: 'autoResumeFollowListAfterCd',
              titleKey: 'set_autoResumeFollowListAfterCd_t',
              descKey: 'set_autoResumeFollowListAfterCd_d',
            },
          ],
        },
        {
          titleKey: 'sec_cooldown_status',
          customRenderer: renderRateLimitStatusSection,
        },
        {
          titleKey: 'sec_retry_queue',
          customRenderer: renderRateLimitQueueSection,
        },
        {
          titleKey: 'sec_retry_history',
          customRenderer: renderRateLimitDoneSection,
        },
      ],
    },
    {
      id: 'general',
      labelKey: 'tab_general',
      icon: ICONS.sliders,
      sections: [
        {
          titleKey: 'sec_settings_mgmt',
          customRenderer: renderGeneralSection,
        },
      ],
    },
  ];

  function formatRelativeTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return t('time_just_now');
    if (diffSec < 3600) return t('time_min_ago', { n: Math.floor(diffSec / 60) });
    if (diffSec < 86400) return t('time_hr_ago', { n: Math.floor(diffSec / 3600) });
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  }

  let rateLimitCountdownTimer = null;

  function stopRateLimitCountdownTicker() {
    if (rateLimitCountdownTimer) {
      clearInterval(rateLimitCountdownTimer);
      rateLimitCountdownTimer = null;
    }
  }

  function updateRateLimitCountdownLabels() {
    if (!state.panelOpen || state.activePanelTab !== 'ratelimit') {
      stopRateLimitCountdownTicker();
      return;
    }
    const contentEl = document.getElementById('xenh-panel-content');
    if (!contentEl) {
      stopRateLimitCountdownTicker();
      return;
    }
    const nodes = contentEl.querySelectorAll('[data-xenh-rl-until]');
    if (nodes.length === 0) {
      stopRateLimitCountdownTicker();
      return;
    }
    const now = Date.now();
    let anyActive = false;
    let justExpired = false;
    for (const el of nodes) {
      const until = Number(el.getAttribute('data-xenh-rl-until')) || 0;
      const prefix = el.getAttribute('data-xenh-rl-prefix') || '';
      const suffix = el.getAttribute('data-xenh-rl-suffix') || '';
      const doneText = el.getAttribute('data-xenh-rl-done') || t('rl_cooling_done');
      const remain = until - now;
      if (remain > 0) {
        anyActive = true;
        el.textContent = `${prefix}${formatCountdownMs(remain)}${suffix}`;
      } else {
        el.textContent = doneText;
        if (!el.hasAttribute('data-xenh-rl-expired')) {
          el.setAttribute('data-xenh-rl-expired', '1');
          justExpired = true;
        }
      }
    }
    if (!anyActive) {
      stopRateLimitCountdownTicker();
    }
    if (justExpired) {
      requestPanelRender();
    }
  }

  function ensureRateLimitCountdownTicker() {
    stopRateLimitCountdownTicker();
    if (!state.panelOpen || state.activePanelTab !== 'ratelimit') return;
    const contentEl = document.getElementById('xenh-panel-content');
    if (!contentEl || !contentEl.querySelector('[data-xenh-rl-until]')) return;
    rateLimitCountdownTimer = setInterval(updateRateLimitCountdownLabels, 1000);
  }

  function renderRateLimitStatusSection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const myUid = getLoggedInUserId();
    const myHandle = getLoggedInHandle();
    const bucket = myUid ? state.rateLimitStore?.byAccount?.[myUid] : null;

    // Count isolated tasks in OTHER accounts (never displayed with target details, only summary count)
    let otherAccountsWithTasks = 0;
    let otherAccountsPendingCount = 0;
    const allBuckets = state.rateLimitStore?.byAccount || {};
    for (const [uid, b] of Object.entries(allBuckets)) {
      if (uid === myUid || !b || !Array.isArray(b.queue)) continue;
      if (b.queue.length > 0) {
        otherAccountsWithTasks++;
        otherAccountsPendingCount += b.queue.length;
      }
    }

    const box = document.createElement('div');
    box.className = 'xenh-sync-summary';

    const topLine = document.createElement('div');
    topLine.className = 'xenh-sync-stat-line';

    const acctLabel = document.createElement('span');
    acctLabel.className = 'xenh-setting-title';
    acctLabel.textContent = myHandle
      ? `@${myHandle}`
      : myUid
        ? t('account_id_label', { uid: myUid })
        : t('not_logged_in');

    const isoTag = document.createElement('span');
    isoTag.className = 'xenh-tag-sync';
    isoTag.textContent = myUid ? t('rl_isolated') : t('not_logged_in');

    topLine.appendChild(acctLabel);
    topLine.appendChild(isoTag);
    box.appendChild(topLine);

    if (otherAccountsPendingCount > 0) {
      const note = document.createElement('div');
      note.className = 'xenh-setting-desc';
      note.style.marginTop = '0';
      note.textContent = t('rl_other_accounts', {
        accts: otherAccountsWithTasks,
        tasks: otherAccountsPendingCount,
      });
      box.appendChild(note);
    }

    card.appendChild(box);

    const now = Date.now();
    const categories = ['follow', 'block', 'follow_list', 'media_probe'];
    for (const cat of categories) {
      const row = document.createElement('div');
      row.className = 'xenh-history-item';

      const left = document.createElement('div');
      left.className = 'xenh-history-meta';

      const title = document.createElement('span');
      title.className = 'xenh-setting-title';
      title.style.fontSize = '13px';
      title.textContent = getRateLimitCategoryLabel(cat);
      left.appendChild(title);

      const cd = bucket?.cooldowns?.[cat];
      const activeUntil = cd && Number(cd.until) > now ? Number(cd.until) : 0;

      const statusSpan = document.createElement('span');
      if (activeUntil > 0) {
        statusSpan.className = 'xenh-tag-warn';
        const cdPrefix = t('rl_cooling_prefix');
        const cdDone = t('rl_cooling_done');
        statusSpan.setAttribute('data-xenh-rl-until', String(activeUntil));
        statusSpan.setAttribute('data-xenh-rl-prefix', cdPrefix);
        statusSpan.setAttribute('data-xenh-rl-done', cdDone);
        statusSpan.textContent = `${cdPrefix}${formatCountdownMs(activeUntil - now)}`;
      } else {
        statusSpan.className = 'xenh-tag-manual';
        statusSpan.textContent = t('rl_normal');
      }
      left.appendChild(statusSpan);

      if (activeUntil > 0 && cd && cd.reason) {
        const reasonSpan = document.createElement('span');
        reasonSpan.className = 'xenh-history-time';
        reasonSpan.textContent = cd.reason;
        left.appendChild(reasonSpan);
      }

      row.appendChild(left);

      if (activeUntil > 0 && myUid) {
        const clearCdBtn = document.createElement('button');
        clearCdBtn.type = 'button';
        clearCdBtn.className = 'xenh-action-btn';
        clearCdBtn.textContent = t('rl_reset_cd_btn');
        clearCdBtn.addEventListener('click', () => {
          if (cat === 'media_probe') {
            state.mediaProbeRateLimitedUntil = 0;
          }
          state.rateLimitStore = loadRateLimitStore();
          const curBucket = state.rateLimitStore?.byAccount?.[myUid];
          if (curBucket) {
            if (curBucket.cooldowns && curBucket.cooldowns[cat]) {
              curBucket.cooldowns[cat].strikes = 0;
              curBucket.cooldowns[cat].until = 0;
              curBucket.cooldowns[cat].updatedAt = Date.now();
            }
            if (Array.isArray(curBucket.queue)) {
              for (const q of curBucket.queue) {
                if (q.category === cat && q.status === 'pending') q.retryAt = Date.now();
              }
            }
            saveRateLimitStore(state.rateLimitStore);
          }
          requestPanelRender({ immediate: true });
          scheduleRateLimitTick();
          showToast(t('rl_reset_cd_toast', { cat: getRateLimitCategoryLabel(cat) }));
        });
        row.appendChild(clearCdBtn);
      }

      card.appendChild(row);
    }

    container.appendChild(card);
  }

  function renderRateLimitQueueSection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const myUid = getLoggedInUserId();
    const bucket = myUid ? state.rateLimitStore?.byAccount?.[myUid] : null;
    const queue = bucket && Array.isArray(bucket.queue) ? bucket.queue : [];
    const pendingCount = queue.filter((q) => q.status === 'pending').length;
    const pausedCount = queue.length - pendingCount;

    const head = document.createElement('div');
    head.className = 'xenh-history-header';

    const summary = document.createElement('span');
    summary.textContent = myUid
      ? t('rl_queue_summary', { total: queue.length, pending: pendingCount, paused: pausedCount })
      : t('please_login');

    const headActions = document.createElement('div');
    headActions.style.display = 'inline-flex';
    headActions.style.gap = '6px';

    const retryAllBtn = document.createElement('button');
    retryAllBtn.type = 'button';
    retryAllBtn.className = 'xenh-action-btn is-primary';
    retryAllBtn.textContent = state.rateLimitDraining ? t('rl_retrying') : t('rl_retry_all');
    retryAllBtn.disabled = !myUid || queue.length === 0 || state.rateLimitDraining;
    retryAllBtn.addEventListener('click', () => {
      drainRateLimitQueueForCurrentAccount({ forceAll: true });
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'xenh-action-btn is-danger';
    clearBtn.textContent = t('clear_btn');
    clearBtn.disabled = !myUid || queue.length === 0 || state.rateLimitDraining;
    clearBtn.addEventListener('click', () => {
      state.rateLimitStore = loadRateLimitStore();
      const b = state.rateLimitStore?.byAccount?.[myUid];
      if (!b) return;
      b.queue = [];
      saveRateLimitStore(state.rateLimitStore);
      requestPanelRender({ immediate: true });
      showToast(t('rl_queue_cleared'));
    });

    headActions.appendChild(retryAllBtn);
    headActions.appendChild(clearBtn);
    head.appendChild(summary);
    head.appendChild(headActions);
    card.appendChild(head);

    const listEl = document.createElement('div');
    listEl.className = 'xenh-history-list';

    if (queue.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'xenh-history-empty';
      empty.textContent = myUid ? t('rl_queue_empty') : t('not_logged_in');
      listEl.appendChild(empty);
    } else {
      const now = Date.now();
      for (const item of queue) {
        const row = document.createElement('div');
        row.className = 'xenh-history-item';

        const meta = document.createElement('div');
        meta.className = 'xenh-history-meta';

        const actTag = document.createElement('span');
        actTag.className = item.category === 'follow' ? 'xenh-tag-sync' : 'xenh-tag-ad';
        actTag.textContent = formatRateLimitActionLabel(item.category, item.action);

        const link = document.createElement('a');
        link.className = 'xenh-history-link';
        const safeSn = sanitizeScreenName(item.screenName);
        link.href = safeSn ? `/${safeSn}` : `/i/user/${encodeURIComponent(item.targetUserId)}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = safeSn ? `@${safeSn}` : `ID:${item.targetUserId}`;

        const cdUntil = Math.max(
          Number(item.retryAt) || 0,
          getAccountCooldownUntil(myUid, item.category)
        );
        const timeSpan = document.createElement('span');
        timeSpan.className = 'xenh-history-time';
        if (item.status === 'paused') {
          timeSpan.textContent = t('rl_paused_reason', {
            reason: item.lastError || t('rl_can_manual_retry'),
          });
        } else if (cdUntil > now) {
          const rPrefix = t('rl_retry_in_prefix');
          const rSuffix = t('rl_retry_in_suffix');
          const rSoon = t('rl_retry_soon');
          timeSpan.setAttribute('data-xenh-rl-until', String(cdUntil));
          timeSpan.setAttribute('data-xenh-rl-prefix', rPrefix);
          timeSpan.setAttribute('data-xenh-rl-suffix', rSuffix);
          timeSpan.setAttribute('data-xenh-rl-done', rSoon);
          timeSpan.textContent = `${rPrefix}${formatCountdownMs(cdUntil - now)}${rSuffix}`;
        } else {
          timeSpan.textContent = t('rl_retry_soon');
        }

        meta.appendChild(actTag);
        meta.appendChild(link);
        meta.appendChild(timeSpan);
        if (item.attempts > 0) {
          const attSpan = document.createElement('span');
          attSpan.className = 'xenh-history-time';
          attSpan.textContent = t('rl_attempt_n', { cur: item.attempts, max: item.maxAttempts });
          meta.appendChild(attSpan);
        }

        const btnGroup = document.createElement('div');
        btnGroup.style.display = 'inline-flex';
        btnGroup.style.gap = '6px';
        btnGroup.style.flexShrink = '0';

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'xenh-action-btn is-primary';
        retryBtn.textContent = t('retry_btn');
        retryBtn.disabled = state.rateLimitDraining;
        retryBtn.addEventListener('click', () => {
          drainRateLimitQueueForCurrentAccount({ forceItemId: item.id });
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'xenh-action-btn';
        delBtn.textContent = t('remove_btn');
        delBtn.addEventListener('click', () => {
          cancelQueuedRetryItem(myUid, item.category, item.targetUserId);
          requestPanelRender({ immediate: true });
        });

        btnGroup.appendChild(retryBtn);
        btnGroup.appendChild(delBtn);

        row.appendChild(meta);
        row.appendChild(btnGroup);
        listEl.appendChild(row);
      }
    }

    card.appendChild(listEl);
    container.appendChild(card);
  }

  function renderRateLimitDoneSection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const myUid = getLoggedInUserId();
    const bucket = myUid ? state.rateLimitStore?.byAccount?.[myUid] : null;
    const doneList = bucket && Array.isArray(bucket.recentDone) ? bucket.recentDone : [];

    const head = document.createElement('div');
    head.className = 'xenh-history-header';

    const summary = document.createElement('span');
    summary.textContent = t('count_items', { n: doneList.length });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'xenh-action-btn';
    clearBtn.textContent = t('clear_btn');
    clearBtn.disabled = !myUid || doneList.length === 0;
    clearBtn.addEventListener('click', () => {
      state.rateLimitStore = loadRateLimitStore();
      const b = state.rateLimitStore?.byAccount?.[myUid];
      if (!b) return;
      b.recentDone = [];
      saveRateLimitStore(state.rateLimitStore);
      requestPanelRender({ immediate: true });
    });

    head.appendChild(summary);
    head.appendChild(clearBtn);
    card.appendChild(head);

    const listEl = document.createElement('div');
    listEl.className = 'xenh-history-list';

    if (doneList.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'xenh-history-empty';
      empty.textContent = t('rl_done_empty');
      listEl.appendChild(empty);
    } else {
      for (const d of doneList) {
        const row = document.createElement('div');
        row.className = 'xenh-history-item';

        const meta = document.createElement('div');
        meta.className = 'xenh-history-meta';

        const tag = document.createElement('span');
        tag.className = d.category === 'follow' ? 'xenh-tag-sync' : 'xenh-tag-ad';
        tag.textContent = t('rl_done_tag', { act: formatRateLimitActionLabel(d.category, d.action) });

        const link = document.createElement('a');
        link.className = 'xenh-history-link';
        const safeSn = sanitizeScreenName(d.screenName);
        link.href = safeSn ? `/${safeSn}` : `/i/user/${encodeURIComponent(d.targetUserId)}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = safeSn ? `@${safeSn}` : `ID:${d.targetUserId}`;

        const time = document.createElement('span');
        time.className = 'xenh-history-time';
        time.textContent = formatRelativeTime(d.doneAt);

        meta.appendChild(tag);
        meta.appendChild(link);
        meta.appendChild(time);
        row.appendChild(meta);
        listEl.appendChild(row);
      }
    }

    card.appendChild(listEl);
    container.appendChild(card);
  }

  function renderMultiAccountSyncSection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const myUid = getLoggedInUserId();
    const stats = getSyncStatsForAccount(myUid);

    const box = document.createElement('div');
    box.className = 'xenh-sync-summary';

    const statLine = document.createElement('div');
    statLine.className = 'xenh-sync-stat-line';

    const acctSpan = document.createElement('span');
    acctSpan.className = 'xenh-setting-title';
    acctSpan.textContent = stats.handle
      ? `@${stats.handle}`
      : myUid
        ? t('account_id_label', { uid: myUid })
        : t('not_logged_in');

    const countSpan = document.createElement('span');
    countSpan.className = 'xenh-setting-desc';
    countSpan.style.marginTop = '0';
    countSpan.textContent = t('pool_stats', {
      total: stats.total,
      synced: stats.synced,
      pending: stats.pending.length,
      skipped: stats.skipped,
    });

    statLine.appendChild(acctSpan);
    statLine.appendChild(countSpan);
    box.appendChild(statLine);

    if (state.syncStatusText) {
      const msg = document.createElement('div');
      msg.className = 'xenh-sync-status-msg';
      msg.textContent = state.syncStatusText;
      box.appendChild(msg);
    }

    const actions = document.createElement('div');
    actions.className = 'xenh-sync-actions';

    if (state.syncRunning) {
      const stopBtn = document.createElement('button');
      stopBtn.type = 'button';
      stopBtn.className = 'xenh-action-btn is-danger';
      stopBtn.textContent = t('sync_stop_btn');
      stopBtn.addEventListener('click', () => {
        state.syncCancelRequested = true;
        state.syncStatusText = t('sync_stopping');
        renderPanelContent();
      });
      actions.appendChild(stopBtn);
    } else {
      const syncBtn = document.createElement('button');
      syncBtn.type = 'button';
      syncBtn.className = 'xenh-action-btn is-primary';
      syncBtn.textContent =
        stats.pending.length > 0 ? t('sync_now_n', { n: stats.pending.length }) : t('sync_check_btn');
      syncBtn.disabled = !myUid || stats.total === 0;
      syncBtn.addEventListener('click', () => {
        syncSharedAdBlocksToCurrentAccount({ manual: true });
      });
      actions.appendChild(syncBtn);
    }

    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'xenh-action-btn';
    exportBtn.textContent = t('pool_export_btn');
    exportBtn.disabled = stats.total === 0;
    exportBtn.setAttribute('data-xenh-tip', t('pool_export_tip'));
    exportBtn.addEventListener('click', async () => {
      // Privacy: strip sourceHandle (exporter's own X handle) before copying shareable JSON
      const sanitizedPool = {};
      for (const [uid, entry] of Object.entries(state.sharedAdBlockPool || {})) {
        if (!entry || typeof entry !== 'object') continue;
        sanitizedPool[uid] = {
          userId: String(entry.userId || uid),
          screenName: sanitizeScreenName(entry.screenName),
          name: String(entry.name || '').slice(0, 100),
          ts: Number(entry.ts) || 0,
        };
      }
      const payload = JSON.stringify({ sharedAdBlockPool: sanitizedPool }, null, 2);
      const ok = await copyText(payload);
      showToast(ok ? t('pool_copied', { n: stats.total }) : t('gen_copy_failed'));
    });
    actions.appendChild(exportBtn);

    const importToggleBtn = document.createElement('button');
    importToggleBtn.type = 'button';
    importToggleBtn.className = 'xenh-action-btn';
    importToggleBtn.textContent = state.showPoolImportBox ? t('collapse_btn') : t('pool_import_btn');
    importToggleBtn.addEventListener('click', () => {
      state.showPoolImportBox = !state.showPoolImportBox;
      renderPanelContent();
    });
    actions.appendChild(importToggleBtn);

    const clearPoolBtn = document.createElement('button');
    clearPoolBtn.type = 'button';
    clearPoolBtn.className = 'xenh-action-btn is-danger';
    clearPoolBtn.textContent = t('clear_btn');
    clearPoolBtn.disabled = stats.total === 0 || state.syncRunning;
    clearPoolBtn.addEventListener('click', () => {
      state.sharedAdBlockPool = {};
      saveSharedAdPool({}, { replace: true });
      state.syncStatusText = t('pool_cleared_status');
      requestPanelRender({ immediate: true });
      showToast(t('pool_cleared_toast'));
    });
    actions.appendChild(clearPoolBtn);

    box.appendChild(actions);

    const hint = document.createElement('div');
    hint.className = 'xenh-setting-desc';
    hint.style.marginTop = '0';
    hint.textContent = t('pool_hint');
    box.appendChild(hint);

    card.appendChild(box);

    if (state.showPoolImportBox) {
      const impBox = document.createElement('div');
      impBox.className = 'xenh-import-box';
      impBox.style.borderTop = '1px solid var(--xenh-border, rgb(47, 51, 54))';

      const ta = document.createElement('textarea');
      ta.className = 'xenh-import-textarea';
      ta.placeholder = t('pool_import_ph');

      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.justifyContent = 'flex-end';
      row.style.gap = '8px';

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'xenh-action-btn is-primary';
      applyBtn.textContent = t('gen_import_btn');
      applyBtn.addEventListener('click', () => {
        try {
          const res = importSharedAdPoolJson(ta.value.trim());
          ta.value = '';
          state.showPoolImportBox = false;
          state.syncStatusText = t('pool_imported_status', { n: res.added });
          renderPanelContent();
          showToast(t('pool_imported_toast', { n: res.added }));
          maybeAutoSyncCurrentAccount();
        } catch (_) {
          showToast(t('gen_invalid_json'));
        }
      });

      row.appendChild(applyBtn);
      impBox.appendChild(ta);
      impBox.appendChild(row);
      card.appendChild(impBox);
    }

    container.appendChild(card);
  }

  function renderBlockHistorySection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const myUid = getLoggedInUserId();
    // Strict account isolation: never expose or wipe other accounts' history when logged out
    const visibleHistory = myUid
      ? state.blockHistory.filter(
          (x) => x && (!x.accountUid || String(x.accountUid) === myUid)
        )
      : [];

    const autoCount = visibleHistory.filter((x) => x.reason === 'auto_ad').length;
    const syncCount = visibleHistory.filter((x) => x.reason === 'sync_ad').length;
    const manualCount = visibleHistory.length - autoCount - syncCount;

    const head = document.createElement('div');
    head.className = 'xenh-history-header';

    const summary = document.createElement('span');
    summary.textContent = myUid
      ? t('history_summary', {
          total: visibleHistory.length,
          manual: manualCount,
          auto: autoCount,
          sync: syncCount,
        })
      : t('please_login');

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'xenh-action-btn';
    clearBtn.textContent = t('clear_btn');
    clearBtn.disabled = !myUid || visibleHistory.length === 0;
    clearBtn.addEventListener('click', () => {
      if (!myUid) return;
      const latest = loadBlockHistory();
      const remaining = latest.filter((x) => x && x.accountUid && String(x.accountUid) !== myUid);
      state.blockHistory = remaining;
      saveBlockHistory(remaining);
      requestPanelRender({ immediate: true });
      showToast(t('history_cleared'));
    });

    head.appendChild(summary);
    head.appendChild(clearBtn);
    card.appendChild(head);

    const listEl = document.createElement('div');
    listEl.className = 'xenh-history-list';

    if (visibleHistory.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'xenh-history-empty';
      empty.textContent = t('history_empty');
      listEl.appendChild(empty);
    } else {
      for (const item of visibleHistory) {
        const row = document.createElement('div');
        row.className = 'xenh-history-item';

        const meta = document.createElement('div');
        meta.className = 'xenh-history-meta';

        const link = document.createElement('a');
        link.className = 'xenh-history-link';
        const safeSn = sanitizeScreenName(item.screenName);
        link.href = safeSn ? `/${safeSn}` : `/i/user/${encodeURIComponent(item.userId)}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = item.screenName ? `@${item.screenName}` : `ID:${item.userId}`;

        const tag = document.createElement('span');
        if (item.reason === 'auto_ad') {
          tag.className = 'xenh-tag-ad';
          tag.textContent = t('tag_auto');
        } else if (item.reason === 'sync_ad') {
          tag.className = 'xenh-tag-sync';
          tag.textContent = t('tag_sync');
        } else {
          tag.className = 'xenh-tag-manual';
          tag.textContent = t('tag_manual');
        }

        const time = document.createElement('span');
        time.className = 'xenh-history-time';
        time.textContent = formatRelativeTime(item.ts);

        meta.appendChild(link);
        meta.appendChild(tag);
        meta.appendChild(time);

        const unblockBtn = document.createElement('button');
        unblockBtn.type = 'button';
        unblockBtn.className = 'xenh-action-btn is-primary';
        unblockBtn.textContent = t('unblock_btn');
        unblockBtn.addEventListener('click', async () => {
          unblockBtn.disabled = true;
          unblockBtn.textContent = t('processing_btn');
          const res = await executeUnblockUser(
            { ...item, accountUid: item.accountUid || myUid },
            {
              removeFromPool: item.reason === 'auto_ad' || item.reason === 'sync_ad',
            }
          );
          if (!res || !res.ok) {
            if (unblockBtn.isConnected) {
              unblockBtn.disabled = false;
              unblockBtn.textContent = t('unblock_btn');
            }
          }
        });

        row.appendChild(meta);
        row.appendChild(unblockBtn);
        listEl.appendChild(row);
      }
    }

    card.appendChild(listEl);
    container.appendChild(card);
  }

  function closeConfirmDialog() {
    const existing = document.getElementById('xenh-confirm-backdrop');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function openConfirmDialog({
    title,
    message,
    confirmText = t('confirm_default'),
    cancelText = t('cancel_default'),
    onConfirm,
  }) {
    closeConfirmDialog();
    const theme = getThemePalette();

    const backdrop = document.createElement('div');
    backdrop.id = 'xenh-confirm-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeConfirmDialog();
    });

    const modal = document.createElement('div');
    modal.id = 'xenh-confirm-modal';
    modal.setAttribute('role', 'alertdialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', title || t('confirm_title_default'));
    modal.style.setProperty('--xenh-bg', theme.bg);
    modal.style.setProperty('--xenh-hover', theme.hover);
    modal.style.setProperty('--xenh-border', theme.border);
    modal.style.setProperty('--xenh-text', theme.text);
    modal.style.setProperty('--xenh-muted', theme.muted);

    const h3 = document.createElement('h3');
    h3.className = 'xenh-confirm-title';
    h3.textContent = title || t('confirm_title_default');

    const p = document.createElement('p');
    p.className = 'xenh-confirm-body';
    p.textContent = message || '';

    const actions = document.createElement('div');
    actions.className = 'xenh-confirm-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'xenh-confirm-btn';
    cancelBtn.setAttribute('data-xenh-confirm-cancel', '1');
    cancelBtn.textContent = cancelText;
    cancelBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeConfirmDialog();
    });

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'xenh-confirm-btn is-primary';
    okBtn.setAttribute('data-xenh-confirm-ok', '1');
    okBtn.textContent = confirmText;
    okBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeConfirmDialog();
      if (typeof onConfirm === 'function') onConfirm();
    });

    actions.appendChild(cancelBtn);
    actions.appendChild(okBtn);
    modal.appendChild(h3);
    modal.appendChild(p);
    modal.appendChild(actions);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
  }

  function renderHideNavEntrySection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const row = document.createElement('div');
    row.className = 'xenh-naventry-row';

    const info = document.createElement('div');
    info.className = 'xenh-setting-info';

    const titleLine = document.createElement('div');
    titleLine.className = 'xenh-setting-title-line';
    const title = document.createElement('span');
    title.className = 'xenh-setting-title';
    title.textContent = t('hide_nav_t');
    titleLine.appendChild(title);
    info.appendChild(titleLine);

    const desc = document.createElement('div');
    desc.className = 'xenh-setting-desc';
    desc.textContent = t('hide_nav_d');
    info.appendChild(desc);

    const isHidden = Boolean(state.config.hideNavControlPanelEntry);
    const swBtn = document.createElement('button');
    swBtn.type = 'button';
    swBtn.className = 'xenh-switch-btn';
    swBtn.setAttribute('data-xenh-hide-nav-entry-toggle', '1');
    swBtn.setAttribute('role', 'switch');
    swBtn.setAttribute('aria-checked', String(isHidden));
    swBtn.setAttribute('aria-label', t('hide_nav_t'));

    const sw = document.createElement('span');
    sw.className = isHidden ? 'xenh-switch is-on' : 'xenh-switch';
    sw.style.display = 'block';
    swBtn.appendChild(sw);

    swBtn.addEventListener('click', () => {
      if (state.config.hideNavControlPanelEntry) {
        updateConfigKey('hideNavControlPanelEntry', false);
        showToast(t('hide_nav_restored'));
        return;
      }
      openConfirmDialog({
        title: t('hide_nav_confirm_t'),
        message: t('hide_nav_confirm_m'),
        confirmText: t('hide_btn'),
        cancelText: t('cancel_default'),
        onConfirm: () => {
          updateConfigKey('hideNavControlPanelEntry', true);
          showToast(t('hide_nav_done'));
        },
      });
    });

    row.appendChild(info);
    row.appendChild(swBtn);
    card.appendChild(row);
    container.appendChild(card);
  }

  function toggleHiddenTweetButton(key, label) {
    const next = { ...(state.config.hiddenTweetButtons || {}) };
    const isCurrentlyHidden =
      key === 'grok_explain' ? Boolean(next.grok_explain || state.config.hideGrokExplainBtn) : Boolean(next[key]);
    if (isCurrentlyHidden) {
      delete next[key];
    } else {
      next[key] = label || getTweetButtonFallbackLabel(key);
    }
    state.config.hiddenTweetButtons = next;
    state.config.hideGrokExplainBtn = Boolean(next.grok_explain);
    saveConfig(state.config);
    onConfigChanged('hiddenTweetButtons');
  }

  function renderTweetButtonsFilterSection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const hiddenMap = { ...(state.config.hiddenTweetButtons || {}) };
    if (state.config.hideGrokExplainBtn && !hiddenMap.grok_explain) {
      hiddenMap.grok_explain = getTweetButtonFallbackLabel('grok_explain');
    }
    const hiddenCount = Object.keys(hiddenMap).length;

    const head = document.createElement('div');
    head.className = 'xenh-tweetbtn-header';

    const summary = document.createElement('span');
    summary.textContent =
      hiddenCount > 0 ? t('hidden_count', { n: hiddenCount }) : t('select_hide_tbtns');

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'xenh-action-btn';
    restoreBtn.setAttribute('data-xenh-restore-tweetbtns', '1');
    restoreBtn.textContent = t('restore_all');
    restoreBtn.disabled = hiddenCount === 0;
    restoreBtn.addEventListener('click', () => {
      state.config.hiddenTweetButtons = {};
      state.config.hideGrokExplainBtn = false;
      saveConfig(state.config);
      onConfigChanged('hiddenTweetButtons');
      showToast(t('restored_tbtns'));
    });

    head.appendChild(summary);
    head.appendChild(restoreBtn);
    card.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'xenh-sidebar-grid';

    for (const key of TWEET_BUTTON_PRESET_KEYS) {
      const label = getTweetButtonFallbackLabel(key);
      const isHidden = Boolean(hiddenMap[key]);
      const tile = document.createElement('div');
      tile.className = isHidden ? 'xenh-tweetbtn-tile is-hidden' : 'xenh-tweetbtn-tile';
      tile.setAttribute('data-xenh-tbtn-key', key);

      const info = document.createElement('div');
      info.className = 'xenh-sidebar-tile-info';

      const title = document.createElement('div');
      title.className = 'xenh-sidebar-tile-title';
      title.textContent = label;
      info.appendChild(title);

      const swBtn = document.createElement('button');
      swBtn.type = 'button';
      swBtn.className = 'xenh-switch-btn';
      swBtn.setAttribute('role', 'switch');
      swBtn.setAttribute('aria-checked', String(isHidden));
      swBtn.setAttribute('aria-label', t('aria_hide_tbtn', { label }));

      const sw = document.createElement('span');
      sw.className = isHidden ? 'xenh-switch is-on' : 'xenh-switch';
      sw.style.display = 'block';
      swBtn.appendChild(sw);

      const onToggle = (e) => {
        e.stopPropagation();
        toggleHiddenTweetButton(key, label);
      };
      swBtn.addEventListener('click', onToggle);
      tile.addEventListener('click', onToggle);

      tile.appendChild(info);
      tile.appendChild(swBtn);
      grid.appendChild(tile);
    }

    card.appendChild(grid);
    container.appendChild(card);
  }

  function isInsideMainOrRightColumn(el) {
    if (!isElementNode(el)) return false;
    if (typeof el.closest === 'function') {
      return Boolean(
        el.closest(
          '[data-testid="primaryColumn"], [data-testid="sidebarColumn"], #xenh-panel-backdrop'
        )
      );
    }
    let cur = el;
    while (cur) {
      const tid = cur.getAttribute && cur.getAttribute('data-testid');
      if (tid === 'primaryColumn' || tid === 'sidebarColumn' || cur.id === 'xenh-panel-backdrop') {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function hasPrimaryLeftNavAnchor(container) {
    if (!container || typeof container.querySelector !== 'function') return false;
    return Boolean(
      container.querySelector(
        '[data-testid="AppTabBar_Home_Link"], [data-testid="AppTabBar_More_Menu"], [data-testid="AppTabBar_Profile_Link"], [data-testid="AppTabBar_Explore_Link"], [data-testid="AppTabBar_Notifications_Link"], a[href="/home"], a[href="/explore"], a[href="/notifications"]'
      )
    );
  }

  function findLowestCommonAncestor(elA, elB) {
    if (!elA || !elB) return null;
    const ancestors = new Set();
    let cur = elA.parentElement;
    while (cur) {
      ancestors.add(cur);
      cur = cur.parentElement;
    }
    cur = elB.parentElement;
    while (cur) {
      if (ancestors.has(cur)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function getNodeDepth(el) {
    let d = 0;
    let cur = el;
    while (cur && cur.parentElement) {
      d++;
      cur = cur.parentElement;
    }
    return d;
  }

  function hasAnyLeftNavItem(el) {
    if (!isElementNode(el) || el.id === 'xenh-nav-entry') return false;
    if (el.tagName === 'H1' || (el.querySelector && el.querySelector('h1'))) return false;
    const sel =
      '[data-testid="AppTabBar_Home_Link"], [data-testid="AppTabBar_More_Menu"], [data-testid="AppTabBar_Profile_Link"], [data-testid="AppTabBar_Explore_Link"], [data-testid="AppTabBar_Notifications_Link"], a[href="/home"], a[href="/explore"], a[href="/notifications"], a[href="/i/chat"], a[href="/messages"], a[href="/i/grok"], a[href="/i/bookmarks"], a[href="/i/premium_sign_up"], a[href="/i/history"]';
    if (typeof el.matches === 'function' && el.matches(sel)) return true;
    return Boolean(el.querySelector && el.querySelector(sel));
  }

  function hasMultipleNavSiblings(el, maxDepth = 4) {
    let probe = el;
    for (let d = 0; d < maxDepth && probe; d++) {
      if (probe.tagName === 'A' || probe.tagName === 'BUTTON') return false;
      const role = (probe.getAttribute('role') || '').toLowerCase();
      if (role === 'link' || role === 'button') return false;
      let count = 0;
      let only = null;
      for (const sub of probe.children) {
        if (!isElementNode(sub) || sub.id === 'xenh-nav-entry') continue;
        if (hasAnyLeftNavItem(sub)) {
          count++;
          only = sub;
          if (count >= 2) return true;
        }
      }
      if (count === 1 && only) {
        probe = only;
        continue;
      }
      return false;
    }
    return false;
  }

  function drillDownToNavItemList(container) {
    let cur = container;
    for (let depth = 0; depth < 6 && cur; depth++) {
      const navChildren = [];
      for (const ch of cur.children) {
        if (!isElementNode(ch) || ch.id === 'xenh-nav-entry') continue;
        if (hasAnyLeftNavItem(ch)) navChildren.push(ch);
      }
      // If all left-nav items are wrapped inside a single intermediate container div, unwrap into it
      // (never unwrap into a single <a>/<button> or single-item wrapper during incremental hydration).
      if (navChildren.length === 1 && hasMultipleNavSiblings(navChildren[0])) {
        cur = navChildren[0];
        continue;
      }
      break;
    }
    return cur;
  }

  function isHorizontalNavBar(container) {
    if (!isElementNode(container)) return false;
    if (
      container.getAttribute('data-testid') === 'BottomBar' ||
      (typeof container.closest === 'function' && container.closest('[data-testid="BottomBar"]'))
    ) {
      return true;
    }
    try {
      const cs = getComputedStyle(container);
      // Only interpret flexDirection on actual flex containers; CSS defaults flex-direction to
      // "row" on display:block elements (e.g. before X's stylesheet attaches), which otherwise
      // falsely rejects the desktop left <nav> until window.load!
      if (cs && (cs.display === 'flex' || cs.display === 'inline-flex')) {
        if (cs.flexDirection === 'column' || cs.flexDirection === 'column-reverse') {
          return false;
        }
        if (cs.flexDirection === 'row' || cs.flexDirection === 'row-reverse') {
          return true;
        }
      }
    } catch (_) {}
    if (typeof container.closest === 'function' && container.closest('header[role="banner"]')) {
      return false;
    }
    try {
      const r = container.getBoundingClientRect();
      // Wide and short (e.g. mobile/tablet 360x56 floating bottom tab bar) -> horizontal!
      if (r && r.width >= 200 && r.height > 0 && r.height <= 110 && r.width > r.height * 1.8) {
        return true;
      }
    } catch (_) {}
    // Check relative coordinates of first two visible direct children
    const rects = [];
    for (const ch of container.children) {
      if (!isElementNode(ch) || ch.id === 'xenh-nav-entry') continue;
      try {
        const cr = ch.getBoundingClientRect();
        if (cr && (cr.width > 0 || cr.height > 0)) {
          rects.push(cr);
          if (rects.length >= 2) break;
        }
      } catch (_) {}
    }
    if (rects.length >= 2) {
      const dx = Math.abs(rects[1].left - rects[0].left);
      const dy = Math.abs(rects[1].top - rects[0].top);
      if (dx > 20 && dx > dy) return true;
    }
    return false;
  }

  function isInsideDialogOrDrawer(el) {
    if (!isElementNode(el)) return false;
    if (typeof el.closest === 'function') {
      return Boolean(el.closest('[data-testid="Drawer"], [role="dialog"]'));
    }
    let cur = el;
    while (cur) {
      const tid = cur.getAttribute && cur.getAttribute('data-testid');
      const role = cur.getAttribute && cur.getAttribute('role');
      if (tid === 'Drawer' || role === 'dialog') return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function findLeftSidebarNavUncached() {
    // Tier 1: Standard <header> / <nav> / [role="navigation"] outside main/right columns & dialogs
    const navCandidates = document.querySelectorAll(
      'header[role="banner"] nav, header nav, nav[role="navigation"], [role="navigation"]'
    );
    for (const candidate of navCandidates) {
      if (
        !isElementNode(candidate) ||
        isInsideMainOrRightColumn(candidate) ||
        isInsideDialogOrDrawer(candidate) ||
        isHorizontalNavBar(candidate)
      ) {
        continue;
      }
      if (hasPrimaryLeftNavAnchor(candidate)) {
        const listEl = drillDownToNavItemList(candidate);
        if (listEl && !isHorizontalNavBar(listEl)) return listEl;
      }
    }

    // Tier 2: Tag-agnostic detection (handles X sidebar builds without <header role="banner"> or <nav>)
    const anchorSelectors = [
      '[data-testid="AppTabBar_Explore_Link"], a[href="/explore"]',
      '[data-testid="AppTabBar_Notifications_Link"], a[href="/notifications"]',
      '[data-testid="AppTabBar_Profile_Link"]',
      '[data-testid="AppTabBar_More_Menu"]',
      'a[href="/i/chat"], a[href="/messages"]',
      'a[href="/i/grok"]',
      'a[href="/i/bookmarks"], a[href="/i/history"]',
      'a[href="/i/premium_sign_up"]',
      '[data-testid="AppTabBar_Home_Link"], a[href="/home"]',
    ];
    const foundAnchors = [];
    for (const sel of anchorSelectors) {
      const nodes = document.querySelectorAll(sel);
      for (const n of nodes) {
        if (!isElementNode(n) || isInsideMainOrRightColumn(n) || isInsideDialogOrDrawer(n)) continue;
        if (typeof n.closest === 'function' && n.closest('h1, [data-testid="BottomBar"]')) continue;
        // Skip the top X brand logo (typically href="/home" with no text label when other /home link exists)
        if (
          n.tagName === 'A' &&
          n.getAttribute('href') === '/home' &&
          n.getAttribute('data-testid') !== 'AppTabBar_Home_Link' &&
          nodes.length > 1 &&
          n === nodes[0]
        ) {
          continue;
        }
        foundAnchors.push(n);
        break;
      }
    }

    if (foundAnchors.length >= 2) {
      let bestLca = null;
      let bestSubtreeCount = 0;
      let bestDepth = -1;
      for (let i = 0; i < foundAnchors.length; i++) {
        for (let j = i + 1; j < foundAnchors.length; j++) {
          const lca = findLowestCommonAncestor(foundAnchors[i], foundAnchors[j]);
          if (
            !lca ||
            lca === document.body ||
            lca === document.documentElement ||
            isInsideMainOrRightColumn(lca) ||
            isInsideDialogOrDrawer(lca) ||
            isHorizontalNavBar(lca)
          ) {
            continue;
          }
          const childSubtrees = new Set();
          for (const a of foundAnchors) {
            let step = a;
            while (step && step.parentElement !== lca) step = step.parentElement;
            if (step && step.parentElement === lca) childSubtrees.add(step);
          }
          if (childSubtrees.size >= 2) {
            const depth = getNodeDepth(lca);
            if (
              childSubtrees.size > bestSubtreeCount ||
              (childSubtrees.size === bestSubtreeCount && depth > bestDepth)
            ) {
              bestLca = lca;
              bestSubtreeCount = childSubtrees.size;
              bestDepth = depth;
            }
          }
        }
      }
      if (bestLca) {
        const listEl = drillDownToNavItemList(bestLca);
        if (listEl && !isHorizontalNavBar(listEl)) return listEl;
      }
    }

    // Tier 3: Fallback to any vertical header[role="banner"] nav with children
    const fallbackNav = document.querySelector('header[role="banner"] nav');
    if (fallbackNav && fallbackNav.children.length > 0 && !isHorizontalNavBar(fallbackNav)) {
      const listEl = drillDownToNavItemList(fallbackNav);
      if (listEl && !isHorizontalNavBar(listEl)) return listEl;
    }
    return null;
  }

  // Bumped on route change / resize: anything derived from page layout must be recomputed.
  let layoutEpoch = 0;
  let leftNavCache = { el: null, at: 0, epoch: -1 };

  // findLeftSidebarNavUncached() calls getComputedStyle/getBoundingClientRect (forced reflow)
  // and used to run 3× per frame. Cache the element while it stays connected.
  function findLeftSidebarNav() {
    const now = Date.now();
    const c = leftNavCache;
    if (c.epoch === layoutEpoch) {
      if (c.el && c.el.isConnected) return c.el;
      if (!c.el && c.at > 0 && now - c.at < 250) return null;
    }
    // Zero-reflow presence check: while React hasn't mounted the banner/nav shell yet, do NOT lock out
    // future lookups with a negative cooldown so the very first nav commit is caught before paint.
    if (
      !document.querySelector(
        'header[role="banner"], header nav, nav[role="navigation"], [data-testid="AppTabBar_Home_Link"], [data-testid="AppTabBar_More_Menu"]'
      )
    ) {
      return null;
    }
    const el = findLeftSidebarNavUncached();
    leftNavCache = { el, at: now, epoch: layoutEpoch };
    return el;
  }

  function getNavItemDescriptor(itemEl) {
    if (!isElementNode(itemEl) || itemEl.id === 'xenh-nav-entry') return null;
    if (itemEl.tagName === 'H1' || (itemEl.querySelector && itemEl.querySelector('h1'))) return null;
    const actionEl =
      itemEl.tagName === 'A' || itemEl.tagName === 'BUTTON'
        ? itemEl
        : itemEl.querySelector('a, button');
    const testId = (
      itemEl.getAttribute('data-testid') ||
      (actionEl && actionEl.getAttribute('data-testid')) ||
      ''
    ).trim();
    const rawHref = actionEl && actionEl.tagName === 'A' ? actionEl.getAttribute('href') || '' : '';
    const hrefPath = rawHref.split('?')[0].split('#')[0].toLowerCase();
    const rawAria = (
      itemEl.getAttribute('aria-label') ||
      (actionEl && actionEl.getAttribute('aria-label')) ||
      ''
    ).trim();

    let label = '';
    const textCandidates = [];
    for (const sp of itemEl.querySelectorAll('span')) {
      if (sp.children.length > 0) continue;
      const t = (sp.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || /^\d+\+?$/.test(t)) continue;
      textCandidates.push(t);
    }
    if (textCandidates.length > 0) {
      label = textCandidates[textCandidates.length - 1];
    } else if (rawAria) {
      label = rawAria.replace(/\s*[（(][^）)]*\d+[^）)]*[）)]\s*$/, '').trim();
    } else {
      label = (itemEl.textContent || '')
        .replace(/\s+/g, ' ')
        .replace(/^\d+\+?\s*/, '')
        .trim();
    }

    let key = '';
    if (testId === 'AppTabBar_Home_Link' || hrefPath === '/home') key = 'home';
    else if (testId === 'AppTabBar_Explore_Link' || hrefPath === '/explore') key = 'explore';
    else if (testId === 'AppTabBar_Notifications_Link' || hrefPath === '/notifications')
      key = 'notifications';
    else if (testId === 'AppTabBar_Profile_Link') key = 'profile';
    else if (testId === 'AppTabBar_More_Menu') key = 'more';
    else if (
      hrefPath === '/i/connect_people' ||
      hrefPath.startsWith('/i/connect_people/') ||
      /^(关注|跟隨|connect)$/i.test(label)
    )
      key = 'connect_follow';
    else if (
      testId === 'AppTabBar_DirectMessage_Link' ||
      hrefPath === '/messages' ||
      hrefPath === '/i/chat' ||
      hrefPath.startsWith('/i/chat/') ||
      /^(聊天|私信|chat|messages?)$/i.test(label)
    )
      key = 'messages';
    else if (
      /^\/i\/calls?(?:\/|$)/.test(hrefPath) ||
      /\/calls$/.test(hrefPath) ||
      /call/i.test(testId) ||
      /^(呼叫|通话|calls?)$/i.test(label)
    )
      key = 'calls';
    else if (hrefPath === '/i/grok' || /grok/i.test(testId) || /^grok$/i.test(label)) key = 'grok';
    else if (hrefPath === '/i/bookmarks' || /bookmark/i.test(testId)) key = 'bookmarks';
    else if (
      hrefPath === '/i/history' ||
      /history/i.test(testId) ||
      /^(历史|历史记录|history)$/i.test(label)
    )
      key = 'history';
    else if (
      /^\/i\/articles(?:\/|$)/.test(hrefPath) ||
      /\/articles$/.test(hrefPath) ||
      /article/i.test(testId) ||
      /^(文章|articles?)$/i.test(label)
    )
      key = 'articles';
    else if (
      /^\/i\/lists(?:\/|$)/.test(hrefPath) ||
      /\/lists$/.test(hrefPath) ||
      /lists/i.test(testId)
    )
      key = 'lists';
    else if (
      /^\/i\/communities(?:\/|$)/.test(hrefPath) ||
      /\/communities$/.test(hrefPath) ||
      /communit/i.test(testId)
    )
      key = 'communities';
    else if (
      hrefPath === '/i/premium_sign_up' ||
      hrefPath.startsWith('/i/premium') ||
      testId === 'premium-signup-tab' ||
      /premium/i.test(testId) ||
      /^premium$/i.test(label)
    )
      key = 'premium';
    else if (
      hrefPath === '/follower_requests' ||
      hrefPath === '/follow_requests' ||
      /^\/i\/follow(?:er)?_requests(?:\/|$)/.test(hrefPath) ||
      /follow.*request/i.test(testId) ||
      /^(关注请求|跟隨要求|follow requests?)$/i.test(label)
    )
      key = 'follow_requests';
    else if (hrefPath === '/i/verified-orgs-signup' || /verified_org/i.test(testId))
      key = 'verified_orgs';
    else if (hrefPath === '/jobs' || hrefPath === '/i/jobs' || /jobs/i.test(testId)) key = 'jobs';
    else if (
      /^\/i\/(?:creator|monetization)(?:\/|$)/.test(hrefPath) ||
      /\/creator(?:_studio)?$/.test(hrefPath) ||
      /creator|monetization/i.test(testId)
    )
      key = 'creator_studio';
    else if (/^(个人资料|個人資料|profile)$/i.test(label))
      key = 'profile';
    else if (/^(更多|more|もっと見る|더 보기)$/i.test(label))
      key = 'more';
    else if (
      testId === 'SideNav_NewTweet_Button' ||
      hrefPath === '/compose/post' ||
      hrefPath === '/compose/tweet'
    )
      return null;
    else if (testId) key = `testid:${testId}`;
    else if (hrefPath && hrefPath !== '/') key = `path:${hrefPath}`;
    else if (label) key = `label:${label.toLowerCase()}`;
    else return null;

    return {
      key,
      label: label || getSidebarFallbackLabel(key),
      el: itemEl,
      hasVisibleText: textCandidates.length > 0,
    };
  }

  function applySidebarItemHiding() {
    const hiddenMap = state.config.hiddenSidebarItems || {};
    const hasHidden = Object.keys(hiddenMap).length > 0;
    if (!hasHidden && !document.querySelector('[data-xenh-nav-hidden]')) return;
    const nav = findLeftSidebarNav();
    if (!nav) return;
    for (const child of nav.children) {
      if (!isElementNode(child) || child.id === 'xenh-nav-entry') continue;
      // Never hide a wrapper div that contains multiple distinct nav links
      if (child.tagName !== 'A' && child.tagName !== 'BUTTON') {
        const navLinks = child.querySelectorAll('a[href], button[data-testid]');
        if (navLinks.length > 1) continue;
      }
      const desc = getNavItemDescriptor(child);
      if (!desc) continue;
      const shouldHide = Boolean(hiddenMap[desc.key]);
      const isHidden = child.getAttribute('data-xenh-nav-hidden') === '1';
      if (shouldHide && !isHidden) {
        child.setAttribute('data-xenh-nav-hidden', '1');
      } else if (!shouldHide && isHidden) {
        child.removeAttribute('data-xenh-nav-hidden');
      }
    }
  }

  function collectSidebarManageItems() {
    const items = [];
    const seen = new Set();
    const hiddenMap = state.config.hiddenSidebarItems || {};

    const nav = findLeftSidebarNav();
    if (nav) {
      for (const child of nav.children) {
        const desc = getNavItemDescriptor(child);
        if (!desc || seen.has(desc.key)) continue;
        seen.add(desc.key);
        items.push({ key: desc.key, label: desc.label, inCurrentNav: true });
      }
    }

    // Fallback preset list if left desktop <nav> is not mounted (e.g. narrow mobile viewport)
    if (items.length === 0) {
      for (const key of Object.keys(SIDEBAR_FALLBACK_LABELS)) {
        seen.add(key);
        items.push({ key, label: getSidebarFallbackLabel(key), inCurrentNav: false });
      }
    }

    // Also include previously hidden items not currently present in this account/page's <nav>
    for (const [key, savedLabel] of Object.entries(hiddenMap)) {
      if (seen.has(key)) continue;
      seen.add(key);
      const isPreset = Object.prototype.hasOwnProperty.call(SIDEBAR_FALLBACK_LABELS, key);
      items.push({
        key,
        label: isPreset ? getSidebarFallbackLabel(key) : savedLabel || key,
        inCurrentNav: false,
      });
    }

    return items;
  }

  function toggleHiddenSidebarItem(key, label) {
    const next = { ...(state.config.hiddenSidebarItems || {}) };
    if (next[key]) {
      delete next[key];
    } else {
      next[key] = label || getSidebarFallbackLabel(key);
    }
    updateConfigKey('hiddenSidebarItems', next);
  }

  function renderSidebarFilterSection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const items = collectSidebarManageItems();
    const hiddenMap = state.config.hiddenSidebarItems || {};
    const hiddenCount = Object.keys(hiddenMap).length;

    const head = document.createElement('div');
    head.className = 'xenh-history-header';

    const summary = document.createElement('span');
    summary.textContent =
      hiddenCount > 0 ? t('hidden_count', { n: hiddenCount }) : t('select_hide_left');

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'xenh-action-btn';
    restoreBtn.textContent = t('restore_all');
    restoreBtn.disabled = hiddenCount === 0;
    restoreBtn.addEventListener('click', () => {
      updateConfigKey('hiddenSidebarItems', {});
      showToast(t('restored_left'));
    });

    head.appendChild(summary);
    head.appendChild(restoreBtn);
    card.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'xenh-sidebar-grid';

    for (const item of items) {
      const isHidden = Boolean(hiddenMap[item.key]);
      const tile = document.createElement('div');
      tile.className = isHidden ? 'xenh-sidebar-tile is-hidden' : 'xenh-sidebar-tile';

      const info = document.createElement('div');
      info.className = 'xenh-sidebar-tile-info';

      const title = document.createElement('div');
      title.className = 'xenh-sidebar-tile-title';
      title.textContent = item.label;
      info.appendChild(title);

      if (!item.inCurrentNav && isHidden) {
        const sub = document.createElement('div');
        sub.className = 'xenh-sidebar-tile-sub';
        sub.textContent = t('not_shown_on_page');
        info.appendChild(sub);
      }

      const swBtn = document.createElement('button');
      swBtn.type = 'button';
      swBtn.className = 'xenh-switch-btn';
      swBtn.setAttribute('role', 'switch');
      swBtn.setAttribute('aria-checked', String(isHidden));
      swBtn.setAttribute('aria-label', t('aria_hide_left', { label: item.label }));

      const sw = document.createElement('span');
      sw.className = isHidden ? 'xenh-switch is-on' : 'xenh-switch';
      sw.style.display = 'block';
      swBtn.appendChild(sw);

      const onToggle = (e) => {
        e.stopPropagation();
        toggleHiddenSidebarItem(item.key, item.label);
      };
      swBtn.addEventListener('click', onToggle);
      tile.addEventListener('click', onToggle);

      tile.appendChild(info);
      tile.appendChild(swBtn);
      grid.appendChild(tile);
    }

    card.appendChild(grid);
    container.appendChild(card);
  }

  // =========================================================================
  // 7b. Right Sidebar Module Hiding & "What's Happening" Promoted Ad Filter
  // =========================================================================
  const PROMOTED_ICON_PATH_PREFIX = 'M19.498 3h-15';
  const PROMOTED_TREND_PREFIX_RE =
    /^(?:Promoted by\b|Sponsored by\b|由.+推广|由.+推廣|Promocionado por\b|Sponsorisé par\b|Gesponsert von\b)/i;
  const PROMOTED_TREND_SUFFIX_RE = /(?:によるプロモーション|님의 프로모션|님이 프로모션함)$/i;
  const PROMOTED_TREND_EXACT_RE =
    /^(?:Promoted|Sponsored|推广|推廣|广告|廣告|プロモーション|프로모션)$/i;

  const RIGHT_SIDEBAR_PRESET_KEYS = [
    'premium_upsell',
    'live_on_x',
    'whats_happening',
    'who_to_follow',
    'todays_news',
    'relevant_people',
    'grok_drawer',
    'chat_drawer',
  ];

  function getAncestorsWithin(el, boundary) {
    const chain = [];
    let cur = el;
    while (cur && cur !== boundary) {
      chain.push(cur);
      cur = cur.parentElement;
    }
    return chain;
  }

  function nodeContains(ancestor, node) {
    if (!ancestor || !node) return false;
    if (typeof ancestor.contains === 'function') return ancestor.contains(node);
    let cur = node;
    while (cur) {
      if (cur === ancestor) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  let cachedSidebarContents = null;

  function findSidebarContentsContainer(sidebar, footerNavHint) {
    if (!sidebar) return null;
    if (
      cachedSidebarContents &&
      cachedSidebarContents.isConnected &&
      sidebar.contains(cachedSidebarContents) &&
      cachedSidebarContents.children.length >= 2
    ) {
      return cachedSidebarContents;
    }
    const footerNav = footerNavHint !== undefined ? footerNavHint : findSidebarFooterNav();
    const landmarks = [];
    if (footerNav && nodeContains(sidebar, footerNav)) landmarks.push(footerNav);
    const searchForm = sidebar.querySelector('form[role="search"], [data-testid="SearchBox_Search_Input"]');
    if (searchForm) landmarks.push(searchForm);
    sidebar.querySelectorAll('section, aside[role="complementary"], [data-testid="news_sidebar"]').forEach((el) => {
      if (!landmarks.includes(el)) landmarks.push(el);
    });

    // Find lowest common ancestor of all distinct sidebar landmarks
    if (landmarks.length >= 2) {
      let common = null;
      for (const lm of landmarks) {
        const chain = getAncestorsWithin(lm, sidebar);
        if (!common) {
          common = new Set(chain);
        } else {
          const nextCommon = new Set();
          for (const node of chain) {
            if (common.has(node)) nextCommon.add(node);
          }
          if (nextCommon.size > 0) common = nextCommon;
        }
      }
      if (common && common.size > 0) {
        // Pick the deepest common ancestor that directly splits into >= 2 child slots
        const firstChain = getAncestorsWithin(landmarks[0], sidebar);
        for (const candidate of firstChain) {
          if (common.has(candidate) && candidate.children.length >= 2) {
            cachedSidebarContents = candidate;
            return candidate;
          }
        }
      }
    }

    // Single-landmark fallback: climb past single-child wrappers
    if (landmarks.length === 1) {
      let cur = landmarks[0].parentElement;
      while (cur && cur !== sidebar && cur.children.length < 2) {
        cur = cur.parentElement;
      }
      if (cur && cur !== sidebar && cur.children.length >= 2) {
        cachedSidebarContents = cur;
        return cur;
      }
    }

    // Structural fallback matching X's sidebar depth
    let cur = sidebar;
    for (let depth = 0; depth < 6 && cur; depth++) {
      if (
        cur.children.length >= 3 &&
        cur.querySelector('aside, section, nav, [data-testid="news_sidebar"]')
      ) {
        cachedSidebarContents = cur;
        return cur;
      }
      cur = cur.children[0] || null;
    }
    return null;
  }

  function extractRightCardHeading(slot) {
    if (!slot) return '';
    const headingEl = slot.querySelector('h2, h1, [role="heading"]');
    if (headingEl) {
      const t = (headingEl.textContent || '').replace(/\s+/g, ' ').trim();
      if (t) return t;
    }
    const spans = slot.querySelectorAll('span');
    for (const sp of spans) {
      if (sp.children.length > 0) continue;
      if (sp.closest('a, button')) continue;
      const t = (sp.textContent || '').replace(/\s+/g, ' ').trim();
      if (t && t.length >= 2 && t.length <= 36 && !/^\d+\+?$/.test(t)) {
        return t;
      }
    }
    return '';
  }

  function classifyRightSidebarSlot(slot, footerNav) {
    if (!isElementNode(slot)) return null;
    if (slot.id === 'xenh-sidebar-ad-notice') return null;
    if (slot.querySelector('form[role="search"], [data-testid="SearchBox_Search_Input"]')) {
      return null;
    }
    if (
      (footerNav && (slot === footerNav || nodeContains(slot, footerNav))) ||
      slot.querySelector('#xenh-sidebar-ad-notice')
    ) {
      return null;
    }
    if (!slot.firstElementChild && !(slot.textContent || '').trim()) return null;

    const heading = extractRightCardHeading(slot);

    if (
      slot.querySelector('aside[role="complementary"] a[href^="https://grok.com"], aside[role="complementary"] a[href^="/i/grok"]')
    ) {
      return { key: 'grok_upsell', label: heading || getRightSidebarFallbackLabel('grok_upsell') };
    }

    if (
      slot.querySelector('a[href^="/i/premium"], [data-testid="super-upsell-UpsellCardRenderProperties"]') ||
      /^(订阅\s*Premium|訂閱\s*Premium|Subscribe to Premium|升級到\s*Premium|プレミアムにサブスクライブ|Premium\s*구독|Suscribirse a Premium)/i.test(
        heading
      )
    ) {
      return { key: 'premium_upsell', label: heading || getRightSidebarFallbackLabel('premium_upsell') };
    }

    if (
      slot.querySelector('[data-testid="news_sidebar"]') ||
      /^(今日新闻|今日新聞|Today['’]s News|今日のニュース|오늘의 뉴스)/i.test(heading)
    ) {
      return { key: 'todays_news', label: heading || getRightSidebarFallbackLabel('todays_news') };
    }

    if (
      /^(X\s*上的直播|X\s*直播|Live on X|Xでライブ放送|X\s*생방송|En direct sur X|En directo en X|Live auf X)/i.test(
        heading
      ) ||
      (slot.querySelector('a[href^="/i/broadcasts/"], a[href^="/i/spaces/"]') &&
        !slot.querySelector('[data-testid="trend"]'))
    ) {
      return { key: 'live_on_x', label: heading || getRightSidebarFallbackLabel('live_on_x') };
    }

    if (
      slot.querySelector('[data-testid="trend"]') ||
      slot.querySelector(
        'section [aria-label*="趋势" i], section [aria-label*="趨勢" i], section [aria-label*="Trending" i], section [aria-label*="トレンド" i], section [aria-label*="트렌드" i]'
      ) ||
      /^(有什么新鲜事|有什麼新鮮事|最新動態|What['’]s happening|いまどうしてる|무슨 일이 일어나고 있나요|Qué está pasando)/i.test(
        heading
      )
    ) {
      return { key: 'whats_happening', label: heading || getRightSidebarFallbackLabel('whats_happening') };
    }

    const hasAside = Boolean(slot.querySelector('aside[role="complementary"]'));
    const hasConnectLink = Boolean(
      slot.querySelector(
        'aside[role="complementary"] a[href^="/i/connect_people"], aside[role="complementary"] a[href^="/i/follow_people"]'
      )
    );
    if (
      hasAside &&
      (/^(相关用户|相關使用者|Relevant people|関連性の高いアカウント|관련 있는 사용자|Personas relevantes|Personnes pertinentes|Relevante Personen)/i.test(
        heading
      ) ||
        (STATUS_PATH_RE.test(location.pathname) &&
          !hasConnectLink &&
          Boolean(slot.querySelector('aside[role="complementary"] [data-testid="UserCell"]'))))
    ) {
      return { key: 'relevant_people', label: heading || getRightSidebarFallbackLabel('relevant_people') };
    }

    if (
      hasConnectLink ||
      slot.querySelector('aside[role="complementary"] [data-testid="UserCell"]') ||
      /^(推荐关注|推薦跟隨|你可能喜欢|你可能也會喜歡|Who to follow|You might like|おすすめユーザー|팔로우 추천|A quién seguir|Tal vez te guste)/i.test(
        heading
      )
    ) {
      return { key: 'who_to_follow', label: heading || getRightSidebarFallbackLabel('who_to_follow') };
    }

    if (heading && slot.querySelector('aside[role="complementary"], section')) {
      return { key: `right:${heading.toLowerCase()}`, label: heading };
    }

    return null;
  }

  let rightSidebarHadHidden = false;

  function applyRightSidebarHiding() {
    const hiddenMap = state.config.hiddenRightSidebarItems || {};
    const hasHidden = Object.keys(hiddenMap).length > 0;
    if (!hasHidden && !rightSidebarHadHidden) return;
    const sidebar = getSidebarColumn();
    if (!sidebar) return;
    const footerNav = findSidebarFooterNav();
    const contents = findSidebarContentsContainer(sidebar, footerNav);
    if (!contents) return;

    let anyHidden = false;
    for (const child of contents.children) {
      if (!isElementNode(child)) continue;
      const desc = classifyRightSidebarSlot(child, footerNav);
      if (!desc) {
        if (child.getAttribute('data-xenh-right-hidden') === '1') {
          child.removeAttribute('data-xenh-right-hidden');
        }
        continue;
      }
      const shouldHide = Boolean(hiddenMap[desc.key]);
      const isHidden = child.getAttribute('data-xenh-right-hidden') === '1';
      if (shouldHide) {
        anyHidden = true;
        if (!isHidden) child.setAttribute('data-xenh-right-hidden', '1');
      } else if (isHidden) {
        child.removeAttribute('data-xenh-right-hidden');
      }
    }
    rightSidebarHadHidden = anyHidden;
  }

  const promotedTrendCache = new WeakMap(); // node -> { textLen, promoted }

  function isPromotedTrendNode(node) {
    if (!isElementNode(node)) return false;
    const textLen = (node.textContent || '').length;
    const cached = promotedTrendCache.get(node);
    if (cached && cached.textLen === textLen) return cached.promoted;
    const promoted = computeIsPromotedTrendNode(node);
    promotedTrendCache.set(node, { textLen, promoted });
    return promoted;
  }

  function computeIsPromotedTrendNode(node) {

    // 1. Exact X promoted square-arrow SVG badge path
    const paths = node.querySelectorAll('path');
    for (const p of paths) {
      const d = p.getAttribute('d') || '';
      if (d.startsWith(PROMOTED_ICON_PATH_PREFIX)) return true;
    }

    // 2. Leaf text label check ("Promoted by ...", "由...推广", "〇〇によるプロモーション", etc.)
    const leafEls = node.querySelectorAll('span, div');
    for (const el of leafEls) {
      if (el.children.length > 0) continue;
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (
        t &&
        (PROMOTED_TREND_PREFIX_RE.test(t) ||
          PROMOTED_TREND_SUFFIX_RE.test(t) ||
          PROMOTED_TREND_EXACT_RE.test(t))
      ) {
        return true;
      }
    }

    // 3. React Fiber promoted metadata check (Firefox/Zen Xray safe)
    try {
      let cur = getReactFiber(node);
      for (let i = 0; i < 12 && cur; i++) {
        const props = cur.memoizedProps;
        if (
          props &&
          (props.promotedMetadata ||
            props.promotedContent ||
            (props.trend && props.trend.promotedMetadata) ||
            (props.item && props.item.promotedMetadata))
        ) {
          return true;
        }
        cur = cur.return;
      }
    } catch (_) {}

    return false;
  }

  function findTrendAdRowContainer(trendNode, section) {
    let cur = trendNode;
    while (cur && cur.parentElement && cur.parentElement !== section) {
      if (cur.getAttribute('data-testid') === 'cellInnerDiv') break;
      const parent = cur.parentElement;
      if (parent.getAttribute('aria-label')) break;
      if (parent.querySelector('h2, h1')) break;
      if (parent.querySelectorAll('[data-testid="trend"]').length > 1) break;
      if (parent.querySelector('a[href="/explore"], a[href*="/i/trends"]')) break;
      cur = parent;
    }
    return cur;
  }

  let trendAdsWereMarked = false;

  function applyWhatsHappeningAdHiding() {
    if (!state.config.hideWhatsHappeningAds) {
      if (trendAdsWereMarked) {
        trendAdsWereMarked = false;
        document.querySelectorAll('[data-xenh-trend-ad="1"]').forEach((el) => {
          el.removeAttribute('data-xenh-trend-ad');
        });
      }
      return;
    }

    const sidebar = getSidebarColumn();
    if (!sidebar) return;

    const sections = sidebar.querySelectorAll('section');
    for (const section of sections) {
      const trends = section.querySelectorAll('[data-testid="trend"]');
      const adRows = new Set();

      for (const trend of trends) {
        if (isPromotedTrendNode(trend)) {
          const row = findTrendAdRowContainer(trend, section);
          if (row) adRows.add(row);
        }
      }

      // Also check top-level timeline rows inside What's happening that lack data-testid="trend"
      const timelineLists = section.querySelectorAll('div[aria-label] > div');
      for (const timelineList of timelineLists) {
        for (const itemRow of timelineList.children) {
          if (!isElementNode(itemRow)) continue;
          if (itemRow.querySelector('h2, h1, [data-testid="trend"]')) continue;
          if (itemRow.querySelector('a[href="/explore"], a[href*="/i/trends"]')) continue;
          if (isPromotedTrendNode(itemRow)) {
            adRows.add(itemRow);
          }
        }
      }

      // Apply & clean stale marks cleanly
      section.querySelectorAll('[data-xenh-trend-ad="1"]').forEach((el) => {
        if (!adRows.has(el)) el.removeAttribute('data-xenh-trend-ad');
      });
      for (const row of adRows) {
        trendAdsWereMarked = true;
        if (row.getAttribute('data-xenh-trend-ad') !== '1') {
          row.setAttribute('data-xenh-trend-ad', '1');
        }
      }
    }
  }

  const PROFILE_UPSELL_EXCLUDE_ANCESTOR_SEL =
    'article, [data-testid="UserCell"], [data-testid="UserDescription"], [data-testid="UserName"], [data-testid="UserProfileHeader_Items"], nav, [role="tablist"], [role="dialog"], #xenh-profile-likes-feed, [data-testid="sidebarColumn"]';
  const PROFILE_UPSELL_LANDMARK_SEL =
    'article, section, nav, [role="tablist"], [data-testid="UserName"], [data-testid="editProfileButton"], a[href$="/header_photo"], [data-testid="UserDescription"], [data-testid="UserProfileHeader_Items"], [data-testid="UserCell"], [data-testid="tweetTextarea_0"], h1, [data-testid="primaryColumn"]';
  const PROFILE_VERIFY_UPSELL_BODY_RE =
    /(?:你尚未通过认证|你尚未通過認證|尚未通过认证|尚未通過認證|You aren['’]t verified yet|You['’]re not verified yet|まだ認証されていません|아직 인증되지 않았습니다|通过认证即可获得|通過認證即可獲得|推广回复|免广告浏览|立即升级你的个人资料|立即升級你的個人資料|Get verified for boosted|boosted replies|ad-free browsing|Upgrade your profile)/i;
  const PROFILE_VERIFY_UPSELL_CTA_RE =
    /(?:获得认证|取得認證|Get verified|Subscribe to Premium|订阅\s*Premium|訂閱\s*Premium|認証を受ける|인증 받기)/i;

  let profileUpsellWasMarked = false;

  function applyProfileVerifyUpsellHiding() {
    if (!state.config.hideProfileVerifyUpsell || !parseProfileRoute()) {
      if (profileUpsellWasMarked) {
        profileUpsellWasMarked = false;
        document.querySelectorAll('[data-xenh-profile-upsell="1"]').forEach((el) => {
          el.removeAttribute('data-xenh-profile-upsell');
        });
      }
      return;
    }

    const primary = getPrimaryColumn() || document.querySelector('main');
    if (!primary) return;

    const ctas = primary.querySelectorAll(
      'a[href^="/i/premium_sign_up"], a[href^="/i/verified-choose"], a[href^="/i/premium"]'
    );
    const matched = new Set();

    for (const cta of ctas) {
      if (cta.closest && cta.closest(PROFILE_UPSELL_EXCLUDE_ANCESTOR_SEL)) continue;
      let card = cta;
      while (card.parentElement && card.parentElement !== primary) {
        const parent = card.parentElement;
        if (parent === document.body || parent === document.documentElement || parent.tagName === 'MAIN') {
          break;
        }
        if (
          (typeof parent.matches === 'function' && parent.matches(PROFILE_UPSELL_LANDMARK_SEL)) ||
          parent.querySelector(PROFILE_UPSELL_LANDMARK_SEL)
        ) {
          break;
        }
        card = parent;
      }
      if (!card || card === cta || card === primary) continue;
      const txt = (card.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt || txt.length > 420) continue;
      const isVerifyUpsell =
        PROFILE_VERIFY_UPSELL_BODY_RE.test(txt) ||
        (Boolean(card.querySelector('button')) && txt.length >= 16 && PROFILE_VERIFY_UPSELL_CTA_RE.test(txt));
      if (isVerifyUpsell) {
        matched.add(card);
      }
    }

    if (profileUpsellWasMarked || matched.size > 0) {
      primary.querySelectorAll('[data-xenh-profile-upsell="1"]').forEach((el) => {
        if (!matched.has(el)) el.removeAttribute('data-xenh-profile-upsell');
      });
      for (const card of matched) {
        profileUpsellWasMarked = true;
        if (card.getAttribute('data-xenh-profile-upsell') !== '1') {
          card.setAttribute('data-xenh-profile-upsell', '1');
        }
      }
    }
  }

  function collectRightSidebarManageItems() {
    const detected = new Map();
    const sidebar = getSidebarColumn();
    if (sidebar) {
      const footerNav = findSidebarFooterNav();
      const contents = findSidebarContentsContainer(sidebar, footerNav);
      if (contents) {
        for (const child of contents.children) {
          const desc = classifyRightSidebarSlot(child, footerNav);
          if (desc && !detected.has(desc.key)) {
            detected.set(desc.key, { key: desc.key, label: desc.label, present: true });
          }
        }
      }
    }
    if (document.querySelector('[data-testid="GrokDrawer"]')) {
      detected.set('grok_drawer', {
        key: 'grok_drawer',
        label: getRightSidebarFallbackLabel('grok_drawer'),
        present: true,
      });
    }
    if (document.querySelector('[data-testid="chat-drawer-root"], [data-testid="DMDrawer"]')) {
      detected.set('chat_drawer', {
        key: 'chat_drawer',
        label: getRightSidebarFallbackLabel('chat_drawer'),
        present: true,
      });
    }

    const items = [];
    const seen = new Set();
    const hiddenMap = state.config.hiddenRightSidebarItems || {};

    // Keep standard right-sidebar cards & bottom-right drawers in stable, predictable order
    for (const key of RIGHT_SIDEBAR_PRESET_KEYS) {
      seen.add(key);
      const live = detected.get(key);
      items.push({
        key,
        label: (live && live.label) || getRightSidebarFallbackLabel(key),
        present: Boolean(live),
      });
    }

    // Append any extra dynamically discovered cards on current page (e.g. grok_upsell or new X cards)
    for (const [key, item] of detected.entries()) {
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(item);
    }

    // Preserve any previously hidden custom keys not on the current page
    for (const [key, savedLabel] of Object.entries(hiddenMap)) {
      if (seen.has(key)) continue;
      seen.add(key);
      const isPreset = Object.prototype.hasOwnProperty.call(RIGHT_SIDEBAR_FALLBACK_LABELS, key);
      items.push({
        key,
        label: isPreset ? getRightSidebarFallbackLabel(key) : savedLabel || key,
        present: false,
      });
    }

    return items;
  }

  function toggleHiddenRightSidebarItem(key, label) {
    const next = { ...(state.config.hiddenRightSidebarItems || {}) };
    if (next[key]) {
      delete next[key];
    } else {
      next[key] = label || getRightSidebarFallbackLabel(key);
    }
    updateConfigKey('hiddenRightSidebarItems', next);
  }

  function renderRightSidebarFilterSection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    const items = collectRightSidebarManageItems();
    const hiddenMap = state.config.hiddenRightSidebarItems || {};
    const hiddenCount = Object.keys(hiddenMap).length;

    const head = document.createElement('div');
    head.className = 'xenh-history-header';

    const summary = document.createElement('span');
    summary.textContent =
      hiddenCount > 0 ? t('hidden_count', { n: hiddenCount }) : t('select_hide_right');

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'xenh-action-btn';
    restoreBtn.setAttribute('data-xenh-restore-right', '1');
    restoreBtn.textContent = t('restore_all');
    restoreBtn.disabled = hiddenCount === 0;
    restoreBtn.addEventListener('click', () => {
      updateConfigKey('hiddenRightSidebarItems', {});
      showToast(t('restored_right'));
    });

    head.appendChild(summary);
    head.appendChild(restoreBtn);
    card.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'xenh-sidebar-grid';

    for (const item of items) {
      const isHidden = Boolean(hiddenMap[item.key]);
      const tile = document.createElement('div');
      tile.className = isHidden ? 'xenh-rsidebar-tile is-hidden' : 'xenh-rsidebar-tile';
      tile.setAttribute('data-xenh-right-key', item.key);

      const info = document.createElement('div');
      info.className = 'xenh-sidebar-tile-info';

      const title = document.createElement('div');
      title.className = 'xenh-sidebar-tile-title';
      title.textContent = item.label;
      info.appendChild(title);

      const swBtn = document.createElement('button');
      swBtn.type = 'button';
      swBtn.className = 'xenh-switch-btn';
      swBtn.setAttribute('role', 'switch');
      swBtn.setAttribute('aria-checked', String(isHidden));
      swBtn.setAttribute('aria-label', t('aria_hide_right', { label: item.label }));

      const sw = document.createElement('span');
      sw.className = isHidden ? 'xenh-switch is-on' : 'xenh-switch';
      sw.style.display = 'block';
      swBtn.appendChild(sw);

      const onToggle = (e) => {
        e.stopPropagation();
        toggleHiddenRightSidebarItem(item.key, item.label);
      };
      swBtn.addEventListener('click', onToggle);
      tile.addEventListener('click', onToggle);

      tile.appendChild(info);
      tile.appendChild(swBtn);
      grid.appendChild(tile);
    }

    card.appendChild(grid);
    container.appendChild(card);
  }

  function renderGeneralSection(container) {
    const card = document.createElement('div');
    card.className = 'xenh-card';

    // Language selector row (Auto-detect X / browser language or pick manually)
    const langRow = document.createElement('div');
    langRow.className = 'xenh-setting-row';
    const langInfo = document.createElement('div');
    langInfo.className = 'xenh-setting-info';
    const langTitle = document.createElement('div');
    langTitle.className = 'xenh-setting-title';
    langTitle.textContent = t('lang_title');
    const langDesc = document.createElement('div');
    langDesc.className = 'xenh-setting-desc';
    langDesc.textContent = t('lang_desc');
    langInfo.appendChild(langTitle);
    langInfo.appendChild(langDesc);
    const langSelect = document.createElement('select');
    langSelect.className = 'xenh-lang-select';
    langSelect.setAttribute('aria-label', t('lang_title'));
    const detectedLoc = detectUserLocale();
    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = t('lang_auto_opt', {
      detected: LOCALE_NATIVE_NAMES[detectedLoc] || detectedLoc,
    });
    langSelect.appendChild(autoOpt);
    for (const [locCode, nativeName] of Object.entries(LOCALE_NATIVE_NAMES)) {
      const opt = document.createElement('option');
      opt.value = locCode;
      opt.textContent = nativeName;
      langSelect.appendChild(opt);
    }
    langSelect.value = SUPPORTED_LOCALES.includes(state.config.language)
      ? state.config.language
      : 'auto';
    langSelect.addEventListener('change', () => {
      updateConfigKey('language', langSelect.value);
    });
    langRow.appendChild(langInfo);
    langRow.appendChild(langSelect);
    card.appendChild(langRow);

    // Entry info row
    const shortcutRow = document.createElement('div');
    shortcutRow.className = 'xenh-setting-row';
    const scInfo = document.createElement('div');
    scInfo.className = 'xenh-setting-info';
    const scTitle = document.createElement('div');
    scTitle.className = 'xenh-setting-title';
    scTitle.textContent = t('gen_open_way_t');
    const scDesc = document.createElement('div');
    scDesc.className = 'xenh-setting-desc';
    scDesc.textContent = t('gen_open_way_d');
    scInfo.appendChild(scTitle);
    scInfo.appendChild(scDesc);
    shortcutRow.appendChild(scInfo);
    card.appendChild(shortcutRow);

    // Export config row
    const exportRow = document.createElement('div');
    exportRow.className = 'xenh-setting-row';
    const exInfo = document.createElement('div');
    exInfo.className = 'xenh-setting-info';
    const exTitle = document.createElement('div');
    exTitle.className = 'xenh-setting-title';
    exTitle.textContent = t('gen_export_t');
    const exDesc = document.createElement('div');
    exDesc.className = 'xenh-setting-desc';
    exDesc.textContent = t('gen_export_d');
    exInfo.appendChild(exTitle);
    exInfo.appendChild(exDesc);
    const exBtn = document.createElement('button');
    exBtn.type = 'button';
    exBtn.className = 'xenh-action-btn is-primary';
    exBtn.textContent = t('gen_copy_cfg');
    exBtn.addEventListener('click', async () => {
      const ok = await copyText(JSON.stringify(state.config, null, 2));
      showToast(ok ? t('gen_cfg_copied') : t('gen_copy_failed'));
    });
    exportRow.appendChild(exInfo);
    exportRow.appendChild(exBtn);
    card.appendChild(exportRow);

    // Import config box
    const importBox = document.createElement('div');
    importBox.className = 'xenh-import-box';
    importBox.style.borderBottom = '1px solid var(--xenh-border, rgb(47, 51, 54))';
    const impLabel = document.createElement('div');
    impLabel.className = 'xenh-setting-title';
    impLabel.textContent = t('gen_import_t');
    const textarea = document.createElement('textarea');
    textarea.className = 'xenh-import-textarea';
    textarea.placeholder = t('gen_import_ph');
    const impBtnWrap = document.createElement('div');
    impBtnWrap.style.display = 'flex';
    impBtnWrap.style.justifyContent = 'flex-end';
    const impBtn = document.createElement('button');
    impBtn.type = 'button';
    impBtn.className = 'xenh-action-btn is-primary';
    impBtn.textContent = t('gen_import_btn');
    impBtn.addEventListener('click', () => {
      try {
        const parsed = JSON.parse(textarea.value.trim());
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('invalid');
        }
        mergeConfigInto(state.config, parsed);
        saveConfig(state.config);
        textarea.value = '';
        onConfigChanged('all');
        showToast(t('gen_cfg_imported'));
      } catch (_) {
        showToast(t('gen_invalid_json'));
      }
    });
    impBtnWrap.appendChild(impBtn);
    importBox.appendChild(impLabel);
    importBox.appendChild(textarea);
    importBox.appendChild(impBtnWrap);
    card.appendChild(importBox);

    // Reset row
    const resetRow = document.createElement('div');
    resetRow.className = 'xenh-setting-row';
    const rsInfo = document.createElement('div');
    rsInfo.className = 'xenh-setting-info';
    const rsTitle = document.createElement('div');
    rsTitle.className = 'xenh-setting-title';
    rsTitle.textContent = t('gen_reset_t');
    const rsDesc = document.createElement('div');
    rsDesc.className = 'xenh-setting-desc';
    rsDesc.textContent = t('gen_reset_d');
    rsInfo.appendChild(rsTitle);
    rsInfo.appendChild(rsDesc);
    const rsBtn = document.createElement('button');
    rsBtn.type = 'button';
    rsBtn.className = 'xenh-action-btn is-danger';
    rsBtn.textContent = t('gen_reset_btn');
    rsBtn.addEventListener('click', () => {
      state.config = createDefaultConfig();
      saveConfig(state.config);
      onConfigChanged('all');
      showToast(t('gen_reset_done'));
    });
    resetRow.appendChild(rsInfo);
    resetRow.appendChild(rsBtn);
    card.appendChild(resetRow);

    // Interceptor health (makes silent breakage visible if X changes its network stack)
    const healthRow = document.createElement('div');
    healthRow.className = 'xenh-setting-row';
    const hInfo = document.createElement('div');
    hInfo.className = 'xenh-setting-info';
    const hTitle = document.createElement('div');
    hTitle.className = 'xenh-setting-title';
    hTitle.textContent = t('gen_health_t');
    const hDesc = document.createElement('div');
    hDesc.className = 'xenh-setting-desc';
    const st = interceptorStats;
    let verdict;
    if (!st.installed) {
      verdict = t('gen_health_off');
    } else if (st.gqlTextResponses === 0 && st.gqlNonTextResponses > 0) {
      verdict = t('gen_health_badfmt');
    } else if (st.xhrOpened > 50 && st.gqlTextResponses === 0) {
      verdict = t('gen_health_nogql');
    } else {
      verdict = t('gen_health_ok');
    }
    hDesc.textContent = t('gen_health_summary', {
      verdict,
      xhr: st.xhrOpened,
      gql: st.gqlTextResponses,
      nontext: st.gqlNonTextResponses ? t('gen_health_nontext', { n: st.gqlNonTextResponses }) : '',
      follow: st.followPatched,
      m3u8: st.m3u8Patched,
    });
    hInfo.appendChild(hTitle);
    hInfo.appendChild(hDesc);
    healthRow.appendChild(hInfo);
    card.appendChild(healthRow);

    container.appendChild(card);
  }

  let panelRenderTimer = 0;
  let lastPanelRenderAt = 0;

  // True while the user is typing in (or has un-submitted text in) a panel text field.
  function isPanelInputBusy() {
    const backdrop = document.getElementById('xenh-panel-backdrop');
    if (!backdrop) return false;
    const ae = document.activeElement;
    if (ae && backdrop.contains(ae)) {
      const tag = ae.tagName;
      if (tag === 'TEXTAREA' || ae.isContentEditable) return true;
      if (tag === 'INPUT' && !/^(checkbox|radio|button|submit|reset)$/i.test(ae.type || '')) return true;
    }
    for (const el of backdrop.querySelectorAll('textarea, input[type="text"], input:not([type])')) {
      if (el.value && el.value.trim()) return true;
    }
    return false;
  }

  /**
   * Re-render the control panel.
   *  - background callers (sync progress, block history, cross-tab updates) are throttled to
   *    one render per 500ms and postponed while the user is typing, so a background auto-block
   *    no longer wipes half-pasted import JSON or jumps the scroll position;
   *  - `immediate` is for direct user actions in the panel.
   */
  function requestPanelRender(opts) {
    if (!state.panelOpen) return;
    if (opts && opts.tab && state.activePanelTab !== opts.tab) return;
    const immediate = Boolean(opts && opts.immediate);
    if (!immediate && isPanelInputBusy()) {
      if (!panelRenderTimer) {
        const retryTab = opts && opts.tab ? opts.tab : '';
        panelRenderTimer = setTimeout(() => {
          panelRenderTimer = 0;
          requestPanelRender(retryTab ? { tab: retryTab } : undefined);
        }, 1000);
      }
      return;
    }
    if (immediate) {
      if (panelRenderTimer) {
        clearTimeout(panelRenderTimer);
        panelRenderTimer = 0;
      }
      lastPanelRenderAt = Date.now();
      renderPanelContent();
      return;
    }
    if (panelRenderTimer) return;
    const wait = Math.max(0, 500 - (Date.now() - lastPanelRenderAt));
    const pendingTab = opts && opts.tab ? opts.tab : '';
    panelRenderTimer = setTimeout(() => {
      panelRenderTimer = 0;
      if (!state.panelOpen) return;
      if (pendingTab && state.activePanelTab !== pendingTab) return;
      if (isPanelInputBusy()) {
        requestPanelRender(pendingTab ? { tab: pendingTab } : undefined);
        return;
      }
      lastPanelRenderAt = Date.now();
      renderPanelContent();
    }, wait);
  }

  function renderPanelContent() {
    if (panelRenderTimer) {
      clearTimeout(panelRenderTimer);
      panelRenderTimer = 0;
    }
    lastPanelRenderAt = Date.now();
    const contentEl = document.getElementById('xenh-panel-content');
    const sidebarEl = document.getElementById('xenh-panel-sidebar');
    if (!contentEl || !sidebarEl) return;

    sidebarEl.querySelectorAll('.xenh-tab-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tabId === state.activePanelTab);
    });

    // Preserve scroll position and any un-submitted text across the rebuild.
    const prevScrollTop = contentEl.scrollTop;
    const prevTab = contentEl.getAttribute('data-xenh-tab');
    const preservedText = new Map();
    for (const el of contentEl.querySelectorAll('textarea, input[type="text"], input:not([type])')) {
      const key = `${el.tagName}|${el.className}|${el.placeholder || ''}`;
      if (el.value) preservedText.set(key, el.value);
    }

    contentEl.replaceChildren();
    const tab = PANEL_TABS.find((tabItem) => tabItem.id === state.activePanelTab) || PANEL_TABS[0];
    contentEl.setAttribute('data-xenh-tab', tab.id);

    for (const section of tab.sections) {
      const secEl = document.createElement('div');
      secEl.className = 'xenh-section';

      const secTitleText = section.titleKey ? t(section.titleKey) : section.title;
      if (secTitleText) {
        const titleEl = document.createElement('div');
        titleEl.className = 'xenh-section-title';
        titleEl.textContent = secTitleText;
        secEl.appendChild(titleEl);
      }

      if (typeof section.customRenderer === 'function') {
        section.customRenderer(secEl);
      } else if (Array.isArray(section.items)) {
        const card = document.createElement('div');
        card.className = 'xenh-card';

        for (const item of section.items) {
          if (item.type === 'toggle') {
            const itemTitleText = item.titleKey ? t(item.titleKey) : item.title || '';
            const itemDescText = item.descKey ? t(item.descKey) : item.desc || '';
            const itemBadgeText = item.badgeKey ? t(item.badgeKey) : item.badge || '';

            const row = document.createElement('div');
            row.className = 'xenh-setting-row';

            const info = document.createElement('div');
            info.className = 'xenh-setting-info';

            const titleLine = document.createElement('div');
            titleLine.className = 'xenh-setting-title-line';

            const titleSpan = document.createElement('span');
            titleSpan.className = 'xenh-setting-title';
            titleSpan.textContent = itemTitleText;
            titleLine.appendChild(titleSpan);

            if (itemBadgeText) {
              const b = document.createElement('span');
              b.className = 'xenh-tag-warn';
              b.textContent = itemBadgeText;
              titleLine.appendChild(b);
            }
            info.appendChild(titleLine);

            if (itemDescText) {
              const d = document.createElement('div');
              d.className = 'xenh-setting-desc';
              d.textContent = itemDescText;
              info.appendChild(d);
            }

            const swBtn = document.createElement('button');
            swBtn.type = 'button';
            swBtn.className = 'xenh-switch-btn';
            swBtn.setAttribute('role', 'switch');
            swBtn.setAttribute('aria-checked', String(Boolean(state.config[item.key])));
            swBtn.setAttribute('aria-label', itemTitleText);

            const sw = document.createElement('span');
            sw.className = state.config[item.key] ? 'xenh-switch is-on' : 'xenh-switch';
            sw.style.display = 'block';
            swBtn.appendChild(sw);

            swBtn.addEventListener('click', () => {
              const nextVal = !state.config[item.key];
              updateConfigKey(item.key, nextVal);
            });

            row.appendChild(info);
            row.appendChild(swBtn);
            card.appendChild(row);
          }
        }
        secEl.appendChild(card);
      }

      contentEl.appendChild(secEl);
    }

    if (preservedText.size > 0) {
      for (const el of contentEl.querySelectorAll('textarea, input[type="text"], input:not([type])')) {
        const key = `${el.tagName}|${el.className}|${el.placeholder || ''}`;
        if (preservedText.has(key) && !el.value) el.value = preservedText.get(key);
      }
    }
    if (prevTab === tab.id && prevScrollTop) contentEl.scrollTop = prevScrollTop;
    ensureRateLimitCountdownTicker();
  }

  function closeControlPanel() {
    if (panelRenderTimer) {
      clearTimeout(panelRenderTimer);
      panelRenderTimer = 0;
    }
    stopRateLimitCountdownTicker();
    closeConfirmDialog();
    state.panelOpen = false;
    const backdrop = document.getElementById('xenh-panel-backdrop');
    if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
  }

  function openControlPanel(initialTabId) {
    if (initialTabId) state.activePanelTab = initialTabId;
    if (document.getElementById('xenh-panel-backdrop')) {
      renderPanelContent();
      return;
    }

    state.panelOpen = true;
    const theme = getThemePalette();

    const backdrop = document.createElement('div');
    backdrop.id = 'xenh-panel-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeControlPanel();
    });

    const modal = document.createElement('div');
    modal.id = 'xenh-panel-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', t('panel_title'));
    modal.style.setProperty('--xenh-bg', theme.bg);
    modal.style.setProperty('--xenh-surface', theme.surface);
    modal.style.setProperty('--xenh-hover', theme.hover);
    modal.style.setProperty('--xenh-border', theme.border);
    modal.style.setProperty('--xenh-text', theme.text);
    modal.style.setProperty('--xenh-muted', theme.muted);

    // Header
    const header = document.createElement('div');
    header.className = 'xenh-panel-header';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'xenh-panel-title-group';
    titleGroup.appendChild(createSvgIcon(ICONS.sliders, '20px'));

    const h2 = document.createElement('h2');
    h2.className = 'xenh-panel-title';
    h2.textContent = t('panel_title');

    const ver = document.createElement('span');
    ver.className = 'xenh-panel-ver';
    ver.textContent = `v${SCRIPT_VERSION}`;

    titleGroup.appendChild(h2);
    titleGroup.appendChild(ver);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'xenh-panel-close';
    closeBtn.setAttribute('aria-label', t('close'));
    closeBtn.setAttribute('data-xenh-tip', t('close'));
    closeBtn.appendChild(createSvgIcon(ICONS.close, '18px'));
    closeBtn.addEventListener('click', closeControlPanel);

    header.appendChild(titleGroup);
    header.appendChild(closeBtn);

    // Body (Sidebar + Content)
    const body = document.createElement('div');
    body.className = 'xenh-panel-body';

    const sidebar = document.createElement('div');
    sidebar.className = 'xenh-panel-sidebar';
    sidebar.id = 'xenh-panel-sidebar';

    for (const tab of PANEL_TABS) {
      const tabBtn = document.createElement('button');
      tabBtn.type = 'button';
      tabBtn.className = 'xenh-tab-btn';
      tabBtn.dataset.tabId = tab.id;
      tabBtn.appendChild(createSvgIcon(tab.icon, '18px'));
      const span = document.createElement('span');
      span.textContent = tab.labelKey ? t(tab.labelKey) : tab.label;
      tabBtn.appendChild(span);
      tabBtn.addEventListener('click', () => {
        state.activePanelTab = tab.id;
        renderPanelContent();
        content.scrollTop = 0;
      });
      sidebar.appendChild(tabBtn);
    }

    const content = document.createElement('div');
    content.className = 'xenh-panel-content';
    content.id = 'xenh-panel-content';

    body.appendChild(sidebar);
    body.appendChild(content);

    modal.appendChild(header);
    modal.appendChild(body);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    renderPanelContent();
  }

  function findLeftNavChildAnchor(nav, matcher) {
    if (!nav) return null;
    for (const child of nav.children) {
      if (!isElementNode(child) || child.id === 'xenh-nav-entry') continue;
      if (matcher(child)) return child;
    }
    return null;
  }

  const DRAWER_SETTINGS_TEXT_RE =
    /^(设置和隐私|設定和隱私|settings and privacy|設定とプライバシー|설정 및 개인정보|configuración y privacidad)$/i;
  const DRAWER_LOGOUT_TEXT_RE = /^(登出|退出登录|登出账号|log out|ログアウト|로그아웃|cerrar sesión)$/i;

  function findMobileDrawerAnchor() {
    // Only look inside overlay layers (mobile slide-out Drawer / sheet dialogs). Never scan
    // document.body: on a timeline that means thousands of controls whose textContent would be
    // read and regex-matched on every pass.
    const layers = getLayersRoot();
    const desktopNav = findLeftSidebarNav();
    const overlayRoots = [];
    // When desktop left sidebar is already present, only inspect actual mobile Drawer/sheetDialog overlays
    // (never treat the desktop Account Switcher /logout popover as a mobile drawer!).
    const overlaySel = desktopNav
      ? '[data-testid="Drawer"], [data-testid="sheetDialog"]'
      : '[data-testid="Drawer"], [data-testid="sheetDialog"], [aria-modal="true"][role="dialog"], [role="dialog"]';
    for (const d of document.querySelectorAll(overlaySel)) {
      if (
        isElementNode(d) &&
        d.id !== 'xenh-panel-modal' &&
        d.id !== 'xenh-confirm-modal' &&
        !d.closest('#xenh-panel-backdrop, #xenh-confirm-backdrop')
      ) {
        overlayRoots.push(d);
      }
    }
    if (overlayRoots.length === 0) return null;

    const roots = [];
    overlayRoots.sort((a, b) => {
      const ad = a.getAttribute('data-testid') === 'Drawer' ? 0 : 1;
      const bd = b.getAttribute('data-testid') === 'Drawer' ? 0 : 1;
      return ad - bd;
    });
    for (const d of overlayRoots) roots.push(d);
    if (layers && !roots.some((r) => r === layers || layers.contains(r))) {
      roots.push(layers);
    }

    const isValidDrawerItem = (el) => {
      if (!isElementNode(el) || el.id === 'xenh-drawer-entry' || el.id === 'xenh-nav-entry') {
        return false;
      }
      if (isInsideMainOrRightColumn(el)) return false;
      if (desktopNav && nodeContains(desktopNav, el)) return false;
      if (
        typeof el.closest === 'function' &&
        el.closest('#xenh-panel-backdrop, #xenh-confirm-backdrop, [data-testid="BottomBar"]')
      ) {
        return false;
      }
      return true;
    };

    const findMatchingControl = (root, hrefSelector, textRe) => {
      if (hrefSelector) {
        const byHref = root.querySelectorAll(hrefSelector);
        for (const el of byHref) {
          if (isValidDrawerItem(el)) return el;
        }
      }
      const controls = root.querySelectorAll('a, button, [role="menuitem"], [role="link"]');
      for (const el of controls) {
        if (!isValidDrawerItem(el)) continue;
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt && textRe.test(txt)) return el;
      }
      return null;
    };

    for (const root of roots) {
      const settingsEl = findMatchingControl(
        root,
        'a[href="/settings"], a[href="/settings/account"], a[href^="/settings/"]',
        DRAWER_SETTINGS_TEXT_RE
      );
      const logoutEl = findMatchingControl(root, 'a[href="/logout"]', DRAWER_LOGOUT_TEXT_RE);
      const primaryEl = settingsEl || logoutEl;
      if (!primaryEl) continue;

      // Skip desktop "更多" dropdown or Account Switcher popover when desktop left sidebar is present
      if (
        desktopNav &&
        !(typeof primaryEl.closest === 'function' && primaryEl.closest('[data-testid="Drawer"]'))
      ) {
        continue;
      }
      // On desktop/tablet, reject pure Account Switcher popovers that only contain /logout without nav/settings links
      if (!settingsEl && logoutEl && !root.querySelector('[data-testid="Drawer"]')) {
        const hasNavItems = Boolean(
          root.querySelector(
            'a[href="/i/bookmarks"], a[href*="/lists"], a[href*="/communities"], [data-testid="AppTabBar_Profile_Link"]'
          )
        );
        if (!hasNavItems) continue;
      }

      const otherEl =
        (logoutEl && logoutEl !== settingsEl ? logoutEl : null) ||
        findMatchingControl(
          root,
          'a[href="/i/history"], a[href="/i/bookmarks"], a[href*="/lists"], a[href*="/communities"], a[href*="/premium"], [data-testid="AppTabBar_Profile_Link"]',
          /^(个人资料|历史|书签|列表|社群|Premium|Profile|Bookmarks|Lists)$/i
        );

      let container = null;
      let anchorRow = primaryEl;
      if (otherEl && otherEl !== primaryEl) {
        const lca = findLowestCommonAncestor(primaryEl, otherEl);
        if (
          lca &&
          lca !== document.body &&
          lca !== document.documentElement &&
          !isInsideMainOrRightColumn(lca) &&
          !lca.querySelector(
            '[data-testid="primaryColumn"], [data-testid="reply"], [data-testid="like"], [data-testid="unlike"]'
          ) &&
          !isHorizontalNavBar(lca)
        ) {
          container = lca;
          anchorRow = primaryEl;
          while (anchorRow && anchorRow.parentElement !== container) {
            anchorRow = anchorRow.parentElement;
          }
        }
      }

      if (!container && primaryEl.parentElement && !isHorizontalNavBar(primaryEl.parentElement)) {
        container = primaryEl.parentElement;
        anchorRow = primaryEl;
      }
      if (!container || !anchorRow || anchorRow.parentElement !== container) continue;
      if (container === desktopNav) continue;
      if (
        container.querySelector(
          '[data-testid="primaryColumn"], [data-testid="reply"], [data-testid="like"], [data-testid="unlike"]'
        )
      ) {
        continue;
      }

      return { container, anchorRow, refLink: primaryEl };
    }
    return null;
  }

  function ensureMobileDrawerEntry() {
    // Always preserve the mobile/tablet slide-out drawer entry even if desktop left-nav entry is hidden,
    // because some mobile userscript managers (e.g. iOS Safari Userscripts / Via) do not expose GM_registerMenuCommand.
    const found = findMobileDrawerAnchor();
    if (!found) {
      const stale = document.getElementById('xenh-drawer-entry');
      if (stale && stale.parentNode) {
        stale._xenhSelfRemoved = true;
        stale.parentNode.removeChild(stale);
      }
      return;
    }

    const { container, anchorRow, refLink } = found;
    let btn = document.getElementById('xenh-drawer-entry');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'xenh-drawer-entry';
      btn.setAttribute('aria-label', t('nav_entry_open_aria'));
      btn.appendChild(createSvgIcon(ICONS.sliders, '24px'));
      const lbl = document.createElement('span');
      lbl.textContent = t('nav_entry');
      btn.appendChild(lbl);
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        hideHoverTooltip();
        openControlPanel();
      });
    }

    if (btn.parentElement !== container || btn.nextElementSibling !== anchorRow) {
      container.insertBefore(btn, anchorRow);
      btn.removeAttribute('data-xenh-measured');
    }

    const theme = getThemePalette();
    const rootFs = getRootFontSizeKey();
    const fontsStatus = (document.fonts && document.fonts.status) || '';
    // Geometry sampling forces layout; only redo it after (re)insertion, font/size or theme change.
    const measureKey = `${theme.mode}|${layoutEpoch}|${rootFs}|${fontsStatus}`;
    if (btn.getAttribute('data-xenh-measured') === measureKey) return;
    btn.setAttribute('data-xenh-measured', measureKey);
    let textColor = theme.text;
    try {
      // Pick the innermost visible text <span> (skipping any <span> wrapping an <svg>)
      let sampleEl = null;
      const spans = refLink.querySelectorAll('span');
      for (const sp of spans) {
        if (sp.querySelector('svg')) continue;
        const t = (sp.textContent || '').trim();
        if (!t) continue;
        sampleEl = sp;
        if (!sp.querySelector('span')) break;
      }
      if (!sampleEl) sampleEl = refLink;

      // Batch ALL reads (computed styles + rects) BEFORE style writes to avoid forced reflows
      const cs = getComputedStyle(sampleEl);
      const rowCs = getComputedStyle(anchorRow);
      const rowRect = anchorRow.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const refSvg = refLink.querySelector('svg');
      const svgRect = refSvg ? refSvg.getBoundingClientRect() : null;
      const txtRect = sampleEl && sampleEl !== refLink ? sampleEl.getBoundingClientRect() : null;

      if (!rowRect || rowRect.height <= 0 || (svgRect && svgRect.width <= 0)) {
        btn.removeAttribute('data-xenh-measured');
      }

      if (cs) {
        if (cs.color && cs.color !== 'rgba(0, 0, 0, 0)' && cs.color !== 'transparent') {
          textColor = cs.color;
        }
        if (cs.fontSize) btn.style.fontSize = cs.fontSize;
        if (cs.fontWeight) btn.style.fontWeight = cs.fontWeight;
        if (cs.fontFamily) btn.style.fontFamily = cs.fontFamily;
        if (cs.lineHeight && cs.lineHeight !== 'normal') btn.style.lineHeight = cs.lineHeight;
        if (cs.letterSpacing) btn.style.letterSpacing = cs.letterSpacing;
        if (cs.wordSpacing) btn.style.wordSpacing = cs.wordSpacing;
        const wkSmooth = cs.getPropertyValue('-webkit-font-smoothing');
        if (wkSmooth) btn.style.setProperty('-webkit-font-smoothing', wkSmooth);
        const mozSmooth = cs.getPropertyValue('-moz-osx-font-smoothing');
        if (mozSmooth) btn.style.setProperty('-moz-osx-font-smoothing', mozSmooth);
      }

      if (rowCs) {
        if (rowCs.marginTop && rowCs.marginTop !== 'auto') btn.style.marginTop = rowCs.marginTop;
        if (rowCs.marginBottom && rowCs.marginBottom !== 'auto') {
          btn.style.marginBottom = rowCs.marginBottom;
        }
      }

      if (rowRect && rowRect.height >= 32 && rowRect.height <= 88) {
        btn.style.minHeight = `${Math.round(rowRect.height)}px`;
        btn.style.paddingTop = '0px';
        btn.style.paddingBottom = '0px';
      }
      if (svgRect && rowRect && svgRect.width >= 16 && svgRect.width <= 36) {
        const iconSvg = btn.querySelector('svg');
        if (iconSvg) {
          iconSvg.style.width = `${Math.round(svgRect.width)}px`;
          iconSvg.style.height = `${Math.round(svgRect.height || svgRect.width)}px`;
        }
        const baseLeft = btnRect && btnRect.width > 0 ? btnRect.left : rowRect.left;
        const padLeft = Math.round(svgRect.left - baseLeft);
        if (padLeft >= 0 && padLeft <= 64) {
          btn.style.paddingLeft = `${padLeft}px`;
        }
        if (txtRect && txtRect.left > svgRect.right) {
          const gap = Math.round(txtRect.left - svgRect.right);
          if (gap >= 8 && gap <= 48) {
            btn.style.gap = `${gap}px`;
          }
        }
      }
    } catch (_) {}
    btn.style.setProperty('--xenh-drawer-text', textColor);
    btn.style.setProperty('--xenh-drawer-hover', theme.hover);
  }

  function ensureControlPanelEntry() {
    if (state.config.hideNavControlPanelEntry) {
      const existing = document.getElementById('xenh-nav-entry');
      if (existing && existing.parentNode) {
        hideHoverTooltip();
        existing._xenhSelfRemoved = true;
        existing.parentNode.removeChild(existing);
      }
      ensureMobileDrawerEntry();
      return;
    }

    let nav = findLeftSidebarNav();
    if (!nav || !nav.parentElement) {
      // Viewport switched to mobile/tablet (no vertical left sidebar) -> clean up stale desktop nav entry
      const stale = document.getElementById('xenh-nav-entry');
      if (stale && stale.parentNode) {
        hideHoverTooltip();
        stale._xenhSelfRemoved = true;
        stale.parentNode.removeChild(stale);
      }
      ensureMobileDrawerEntry();
      return;
    }

    let btn = document.getElementById('xenh-nav-entry');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'xenh-nav-entry';
      btn.setAttribute('aria-label', t('nav_entry_open_aria'));

      const inner = document.createElement('div');
      inner.className = 'xenh-nav-inner';
      inner.appendChild(createSvgIcon(ICONS.sliders, '26.25px'));

      const lbl = document.createElement('span');
      lbl.className = 'xenh-nav-label';
      lbl.textContent = t('nav_entry');
      inner.appendChild(lbl);

      btn.appendChild(inner);
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        hideHoverTooltip();
        openControlPanel();
      });
    }

    // Place "增强设置" directly above "更多" (falling back to after "个人资料" or before "帖子")
    let moreBtn = nav.querySelector('[data-testid="AppTabBar_More_Menu"]');
    if (!moreBtn) {
      const buttons = nav.querySelectorAll('button');
      for (const b of buttons) {
        if (b.id === 'xenh-nav-entry') continue;
        const aria = (b.getAttribute('aria-label') || '').trim();
        const txt = (b.textContent || '').replace(/\s+/g, ' ').trim();
        if (/^(更多|more|もっと見る|더 보기|más opciones|más)$/i.test(aria) || /^(更多|more|もっと見る|더 보기|más opciones|más)$/i.test(txt)) {
          moreBtn = b;
          break;
        }
      }
    }

    let targetContainer = nav;
    let moreAnchor = moreBtn;
    if (moreAnchor) {
      while (moreAnchor && moreAnchor.parentElement !== targetContainer) {
        moreAnchor = moreAnchor.parentElement;
      }
      // Safety guard: if moreAnchor accidentally wraps multiple nav items (e.g. Home + More),
      // step down into the tightest wrapper that holds only the single "更多" item!
      while (
        moreAnchor &&
        moreAnchor.querySelector &&
        moreAnchor.querySelector('a[href="/home"], a[href="/explore"], a[href="/notifications"]')
      ) {
        targetContainer = moreAnchor;
        moreAnchor = moreBtn;
        while (moreAnchor && moreAnchor.parentElement !== targetContainer) {
          moreAnchor = moreAnchor.parentElement;
        }
        if (moreAnchor === targetContainer) break;
      }
    }

    if (moreAnchor && moreAnchor.parentElement === targetContainer) {
      if (btn.parentElement !== targetContainer || btn.nextElementSibling !== moreAnchor) {
        targetContainer.insertBefore(btn, moreAnchor);
        btn.removeAttribute('data-xenh-measured');
      }
    } else {
      const profileAnchor = findLeftNavChildAnchor(targetContainer, (ch) => {
        const desc = getNavItemDescriptor(ch);
        return Boolean(desc && desc.key === 'profile');
      });
      if (profileAnchor) {
        if (btn.parentElement !== targetContainer || profileAnchor.nextElementSibling !== btn) {
          targetContainer.insertBefore(btn, profileAnchor.nextSibling);
          btn.removeAttribute('data-xenh-measured');
        }
      } else {
        const composeAnchor = findLeftNavChildAnchor(targetContainer, (ch) => {
          return Boolean(
            ch.getAttribute('data-testid') === 'SideNav_NewTweet_Button' ||
              (ch.querySelector &&
                ch.querySelector(
                  '[data-testid="SideNav_NewTweet_Button"], a[href="/compose/post"], a[href="/compose/tweet"]'
                ))
          );
        });
        if (composeAnchor) {
          if (btn.parentElement !== targetContainer || btn.nextElementSibling !== composeAnchor) {
            targetContainer.insertBefore(btn, composeAnchor);
            btn.removeAttribute('data-xenh-measured');
          }
        } else if (btn.parentElement !== targetContainer) {
          targetContainer.appendChild(btn);
          btn.removeAttribute('data-xenh-measured');
        }
      }
    }

    // Layout measurement below forces synchronous reflow (getBoundingClientRect /
    // getComputedStyle on every nav item). Only redo it when placement, viewport, font or theme changed.
    const themeForKey = getThemePalette();
    const rootFs = getRootFontSizeKey();
    const fontsStatus = (document.fonts && document.fonts.status) || '';
    const measureKey = `${themeForKey.mode}|${layoutEpoch}|${rootFs}|${fontsStatus}`;
    if (btn.getAttribute('data-xenh-measured') === measureKey) {
      ensureMobileDrawerEntry();
      return;
    }
    btn.setAttribute('data-xenh-measured', measureKey);

    const findVisibleLeafLabelSpan = (rootEl) => {
      if (!rootEl || !rootEl.querySelectorAll) return null;
      let fallback = null;
      for (const sp of rootEl.querySelectorAll('span')) {
        if (sp.children.length > 0) continue;
        if (sp.closest && sp.closest('svg')) continue;
        const t = (sp.textContent || '').replace(/\s+/g, ' ').trim();
        if (!t || /^\d+\+?$/.test(t)) continue;
        try {
          const cs = getComputedStyle(sp);
          if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
          const sr = sp.getBoundingClientRect();
          if (sr && sr.width > 12 && sr.height > 8) return { el: sp, cs, rect: sr };
          if (!fallback) fallback = { el: sp, cs, rect: sr };
        } catch (_) {}
      }
      return fallback;
    };

    const findVisibleNavIconSvg = (rootEl) => {
      if (!rootEl || !rootEl.querySelectorAll) return null;
      for (const svg of rootEl.querySelectorAll('svg')) {
        try {
          const cs = getComputedStyle(svg);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const sr = svg.getBoundingClientRect();
          if (sr && sr.width >= 16 && sr.width <= 40 && sr.height >= 16 && sr.height <= 40) {
            return { el: svg, rect: sr };
          }
        } catch (_) {}
      }
      return null;
    };

    // Measure true rendered layout width (never expand in compact icon-only mode even if CSS-hidden spans exist!)
    let navWidth = 0;
    try {
      navWidth = targetContainer.getBoundingClientRect().width || 0;
    } catch (_) {}
    let maxItemWidth = 0;
    let hasVisiblyRenderedLabel = false;
    const visibleSiblingRows = [];
    for (const ch of targetContainer.children) {
      if (!isElementNode(ch) || ch.id === 'xenh-nav-entry') continue;
      if (ch.getAttribute('data-xenh-nav-hidden') === '1') continue;
      try {
        if (getComputedStyle(ch).display === 'none') continue;
      } catch (_) {}
      if (ch.tagName === 'H1' || (ch.querySelector && ch.querySelector('h1'))) continue;
      if (
        ch.getAttribute('data-testid') === 'SideNav_NewTweet_Button' ||
        (ch.querySelector &&
          ch.querySelector(
            '[data-testid="SideNav_NewTweet_Button"], a[href="/compose/post"], a[href="/compose/tweet"]'
          ))
      ) {
        continue;
      }
      visibleSiblingRows.push(ch);
      try {
        const r = ch.getBoundingClientRect();
        if (r && r.width > maxItemWidth) maxItemWidth = r.width;
      } catch (_) {}
      if (!hasVisiblyRenderedLabel) {
        const lblHit = findVisibleLeafLabelSpan(ch);
        if (lblHit && lblHit.rect && lblHit.rect.width > 12 && lblHit.rect.height > 8) {
          hasVisiblyRenderedLabel = true;
        }
      }
    }

    let isExpanded;
    if (navWidth > 0 && navWidth < 135) {
      isExpanded = false;
    } else if (maxItemWidth > 0 && maxItemWidth < 100) {
      isExpanded = false;
    } else if (navWidth <= 0 && maxItemWidth <= 0) {
      // Pre-layout microtask fallback (before first paint measures exact rect width):
      // follow X's desktop expanded sidebar breakpoint; unmeasured flag allows immediate refine on next frame.
      isExpanded = typeof window !== 'undefined' && (window.innerWidth || 0) >= 1265;
    } else {
      isExpanded = navWidth >= 140 || hasVisiblyRenderedLabel;
    }

    const theme = getThemePalette();

    // Auto-sample typography, font smoothing, icon size, gap and padding from an INACTIVE sibling
    // nav item ("更多" first, then any inactive sibling) so Mac/Windows/Linux & X font-size sliders
    // always match 1:1 automatically.
    let navTextColor = theme.text;
    let sampledTypography = false;
    try {
      const candidates = [];
      if (moreAnchor && moreAnchor.getAttribute('data-xenh-nav-hidden') !== '1') {
        candidates.push(moreAnchor);
      }
      for (const ch of visibleSiblingRows) {
        if (ch !== moreAnchor) candidates.push(ch);
      }

      let bestSample = null;
      let fallbackSample = null;
      for (const row of candidates) {
        const actionEl =
          row.tagName === 'A' || row.tagName === 'BUTTON'
            ? row
            : row.querySelector('a, button') || row;
        const isCurrentActive =
          actionEl.getAttribute('aria-current') === 'page' ||
          row.getAttribute('aria-current') === 'page';
        const labelHit = findVisibleLeafLabelSpan(row);
        const svgHit = findVisibleNavIconSvg(row);
        if (!labelHit && !svgHit) continue;
        const weightNum = labelHit && labelHit.cs ? parseInt(labelHit.cs.fontWeight, 10) || 400 : 400;
        const hasVisibleLabel = Boolean(
          labelHit && labelHit.rect && labelHit.rect.width > 12 && labelHit.rect.height > 8
        );
        const sample = { row, actionEl, labelHit, svgHit, isCurrentActive, weightNum, hasVisibleLabel };
        if (!fallbackSample) fallbackSample = sample;
        if (!isCurrentActive && weightNum < 600 && (!isExpanded || hasVisibleLabel)) {
          bestSample = sample;
          break;
        }
        if (!bestSample && (!isExpanded || hasVisibleLabel)) {
          bestSample = sample;
        }
      }

      const chosen = bestSample || fallbackSample;
      if (chosen) {
        const { row, actionEl, labelHit, svgHit, isCurrentActive, weightNum } = chosen;
        const typoCs = (labelHit && labelHit.cs) || getComputedStyle(actionEl);
        if (typoCs) {
          if (typoCs.color && typoCs.color !== 'rgba(0, 0, 0, 0)' && typoCs.color !== 'transparent') {
            navTextColor = typoCs.color;
          }
          if (labelHit && labelHit.cs) {
            if (typoCs.fontFamily) btn.style.setProperty('--xenh-nav-font-family', typoCs.fontFamily);
            if (typoCs.fontSize && parseFloat(typoCs.fontSize) > 0) {
              btn.style.setProperty('--xenh-nav-font-size', typoCs.fontSize);
            }
            if (typoCs.lineHeight && typoCs.lineHeight !== 'normal') {
              btn.style.setProperty('--xenh-nav-line-height', typoCs.lineHeight);
            }
            if (!isCurrentActive && weightNum > 0 && weightNum < 600) {
              btn.style.setProperty('--xenh-nav-font-weight', typoCs.fontWeight);
            } else {
              btn.style.setProperty('--xenh-nav-font-weight', '400');
            }
            if (typoCs.letterSpacing) {
              btn.style.setProperty('--xenh-nav-letter-spacing', typoCs.letterSpacing);
            }
            if (typoCs.wordSpacing) {
              btn.style.setProperty('--xenh-nav-word-spacing', typoCs.wordSpacing);
            }
            if (typoCs.fontStyle) {
              btn.style.setProperty('--xenh-nav-font-style', typoCs.fontStyle);
            }
            if (typoCs.textRendering) {
              btn.style.setProperty('--xenh-nav-text-rendering', typoCs.textRendering);
            }
            const wkSmooth = typoCs.getPropertyValue('-webkit-font-smoothing');
            if (wkSmooth) btn.style.setProperty('-webkit-font-smoothing', wkSmooth);
            const mozSmooth = typoCs.getPropertyValue('-moz-osx-font-smoothing');
            if (mozSmooth) btn.style.setProperty('-moz-osx-font-smoothing', mozSmooth);
            sampledTypography = true;
          }
        }

        // Match icon SVG rendered size (scales automatically with X's Display Font Size slider)
        if (svgHit && svgHit.rect) {
          const iconSvg = btn.querySelector('.xenh-nav-inner svg');
          if (iconSvg) {
            const sz = `${Math.round(svgHit.rect.width * 100) / 100}px`;
            iconSvg.style.width = sz;
            iconSvg.style.height = sz;
          }
        }

        // Match vertical padding of sibling row
        const rowCs = getComputedStyle(actionEl);
        if (rowCs) {
          const pt = parseFloat(rowCs.paddingTop);
          const pb = parseFloat(rowCs.paddingBottom);
          if (Number.isFinite(pt) && pt >= 0 && pt <= 16) {
            btn.style.setProperty('--xenh-nav-row-pad-top', `${pt}px`);
          }
          if (Number.isFinite(pb) && pb >= 0 && pb <= 16) {
            btn.style.setProperty('--xenh-nav-row-pad-bottom', `${pb}px`);
          }
        }

        // Match pill padding & icon-to-label gap
        if (svgHit && svgHit.rect) {
          if (isExpanded && labelHit && labelHit.rect && labelHit.rect.left > svgHit.rect.right) {
            const gap = Math.round(labelHit.rect.left - svgHit.rect.right);
            if (gap >= 8 && gap <= 36) {
              btn.style.setProperty('--xenh-nav-gap', `${gap}px`);
            }
          }
          let pillEl = null;
          if (isExpanded && labelHit && labelHit.el) {
            const lca = findLowestCommonAncestor(svgHit.el, labelHit.el);
            if (lca && nodeContains(row, lca)) pillEl = lca;
          }
          if (!pillEl) {
            let cur = svgHit.el.parentElement;
            while (cur && cur !== row && cur !== actionEl) {
              const pcs = getComputedStyle(cur);
              const padL = parseFloat(pcs.paddingLeft) || 0;
              const rad = parseFloat(pcs.borderTopLeftRadius) || 0;
              if (padL >= 6 || rad >= 16) {
                pillEl = cur;
                break;
              }
              cur = cur.parentElement;
            }
          }
          if (pillEl) {
            const pillRect = pillEl.getBoundingClientRect();
            const padLeft = Math.round(svgHit.rect.left - pillRect.left);
            const padTop = Math.round(svgHit.rect.top - pillRect.top);
            if (padLeft >= 4 && padLeft <= 24) {
              btn.style.setProperty('--xenh-nav-pad-left', `${padLeft}px`);
            }
            if (padTop >= 4 && padTop <= 24) {
              btn.style.setProperty('--xenh-nav-pad-y', `${padTop}px`);
            }
            if (isExpanded && labelHit && labelHit.rect && pillRect.right > labelHit.rect.right) {
              const padRight = Math.round(pillRect.right - labelHit.rect.right);
              if (padRight >= 8 && padRight <= 40) {
                btn.style.setProperty('--xenh-nav-pad-right', `${padRight}px`);
              }
            }
          }
        }
      }
    } catch (_) {}

    // If layout or expanded sidebar labels hadn't painted yet, allow the next pass to re-sample once ready
    if (navWidth <= 0 || (isExpanded && !sampledTypography && visibleSiblingRows.length > 0)) {
      btn.removeAttribute('data-xenh-measured');
    }

    btn.classList.toggle('is-expanded', isExpanded);
    if (isExpanded) {
      btn.removeAttribute('data-xenh-tip');
    } else {
      btn.setAttribute('data-xenh-tip', t('nav_entry'));
    }
    btn.style.justifyContent = isExpanded ? 'flex-start' : 'center';
    btn.style.setProperty('--xenh-nav-text', navTextColor);
    btn.style.setProperty('--xenh-nav-hover', theme.hover);
    ensureMobileDrawerEntry();
  }

  // =========================================================================
  // 8. Main Lifecycle, Keyboard Shortcuts, Multi-Tab Sync & SPA Watcher
  // =========================================================================
  //
  // Scheduling model (replaces the old "run every feature over the whole page on every DOM
  // mutation, every frame" loop):
  //
  //  * Tweet tier  - MutationObserver collects only the <article>s that were added or changed;
  //                  they are processed in the next animation frame (so injected buttons appear
  //                  in the same frame as the tweet, without flicker).
  //  * Page tier   - left/right sidebars, entry buttons, lightbox, sensitive interstitials,
  //                  profile media tabs. Throttled (PAGE_PASS_INTERVAL_MS) and gated by which
  //                  region of the page actually mutated.
  //  * Safety net  - at most every FULL_PASS_INTERVAL_MS (only while the page is mutating) a full
  //                  pass re-runs everything, covering anything the region heuristics missed
  //                  (e.g. React swapping an <img src> without a childList mutation).

  const ARTICLE_SEL = 'article[data-testid="tweet"]';
  const OWN_NODE_SEL = [
    '[data-xenh-copy-wrap]',
    '[data-xenh-dl-wrap]',
    '[data-xenh-block-wrap]',
    '[data-xenh-media-tab]',
    '[data-xenh-likes-tab]',
    '#xenh-profile-likes-feed',
    '#xenh-likes-img-lightbox',
    '#xenh-nav-entry',
    '#xenh-drawer-entry',
    '#xenh-panel-backdrop',
    '#xenh-confirm-backdrop',
    '#xenh-toast',
    '#xenh-tooltip',
    '#xenh-sidebar-ad-notice',
    '#xenh-follow-search-results',
    '#xenh-follow-filter-host',
    '#xenh-follow-subbar-host',
  ].join(', ');
  const PAGE_PASS_INTERVAL_MS = 250;
  const FULL_PASS_INTERVAL_MS = 2000;

  let cachedPrimaryColumn = null;
  let cachedSidebarColumn = null;
  let cachedLayersRoot = null;

  function getPrimaryColumn() {
    if (!cachedPrimaryColumn || !cachedPrimaryColumn.isConnected) {
      cachedPrimaryColumn = document.querySelector('[data-testid="primaryColumn"]');
    }
    return cachedPrimaryColumn;
  }

  function getSidebarColumn() {
    if (!cachedSidebarColumn || !cachedSidebarColumn.isConnected) {
      cachedSidebarColumn = document.querySelector('[data-testid="sidebarColumn"]');
    }
    return cachedSidebarColumn;
  }

  function getLayersRoot() {
    if (!cachedLayersRoot || !cachedLayersRoot.isConnected) {
      cachedLayersRoot = document.getElementById('layers');
    }
    return cachedLayersRoot;
  }

  // ---- Tweet tier ----------------------------------------------------------------------------
  const dirtyArticles = new Set();
  let articleFlushScheduled = false;
  let followListDirty = false;

  function scheduleArticleFlush() {
    if (articleFlushScheduled) return;
    articleFlushScheduled = true;
    requestAnimationFrame(flushDirtyArticles);
  }

  function flushDirtyArticles() {
    articleFlushScheduled = false;
    if (dirtyArticles.size > 0) {
      const batch = Array.from(dirtyArticles);
      dirtyArticles.clear();
      processArticles(batch);
    }
    // The follow-list filter collapses cells as they stream in; it must run promptly
    // (same frame) to stay "zero-gap", so it lives in the fast tier, but only on follow routes.
    if (followListDirty) {
      followListDirty = false;
      if (FOLLOW_ROUTE_RE.test(location.pathname)) applyFollowListFilter();
    }
  }

  function markArticleDirty(article) {
    if (article) dirtyArticles.add(article);
  }

  // ---- Page tier -----------------------------------------------------------------------------
  const pendingPageFlags = { full: false, chrome: false, main: false, sidebar: false, layers: false };
  let pagePassTimer = 0;
  let pagePassRafPending = false;
  let lastPagePassAt = 0;
  let lastFullPassAt = 0;

  function schedulePagePass(flags) {
    if (flags) {
      for (const k of Object.keys(pendingPageFlags)) {
        if (flags[k]) pendingPageFlags[k] = true;
      }
    }
    if (pagePassTimer || pagePassRafPending) return;
    const wait = Math.max(0, PAGE_PASS_INTERVAL_MS - (Date.now() - lastPagePassAt));
    pagePassTimer = setTimeout(() => {
      pagePassTimer = 0;
      pagePassRafPending = true;
      requestAnimationFrame(runPagePass);
    }, wait);
  }

  function runPagePass() {
    pagePassRafPending = false;
    const now = Date.now();
    lastPagePassAt = now;
    const f = { ...pendingPageFlags };
    for (const k of Object.keys(pendingPageFlags)) pendingPageFlags[k] = false;
    const full = f.full || now - lastFullPassAt >= FULL_PASS_INTERVAL_MS;
    if (full) lastFullPassAt = now;

    const step = (fn) => {
      try {
        fn();
      } catch (err) {
        try {
          console.warn('[X-Enhancer] page pass step failed:', err);
        } catch (_) {}
      }
    };

    step(checkActiveAccountChanged);
    if (full || f.chrome) step(applySidebarItemHiding);
    if (full || f.chrome || f.layers) step(ensureControlPanelEntry); // also handles mobile drawer
    if (full || f.sidebar) {
      step(applyRightSidebarHiding);
      step(applyWhatsHappeningAdHiding);
      step(renderSidebarAdNotice);
    } else if (state.sidebarAdNotice && !document.getElementById('xenh-sidebar-ad-notice')) {
      step(renderSidebarAdNotice);
    }
    if (full || f.layers) {
      step(upgradeVisibleMediaQuality);
      step(scanMediaLightboxDialogs);
    }
    if (full || f.main || f.layers) step(processSensitiveContent);
    if (full || f.main) step(applyProfileVerifyUpsellHiding);
    if (full || f.main || f.chrome) {
      step(processProfileMediaTabs);
      step(processProfileLikesTab);
    }
    if (full) {
      step(applyFollowListFilter);
      step(() => processArticles(document.querySelectorAll(ARTICLE_SEL), { safetyNet: true }));
    }
  }

  // Public entry point used throughout the script. Callers use it after state changes that may
  // affect any feature, so it requests a (throttled) full pass.
  function scheduleScan(opts) {
    schedulePagePass({ full: true, ...(opts || {}) });
  }

  // ---- Mutation routing ----------------------------------------------------------------------
  function isOwnElement(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur._xenhOwn === true) return true;
      const id = cur.id;
      if (id && id.startsWith('xenh-')) return true;
      if (cur.hasAttribute && cur.hasAttribute('data-xenh-own')) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isOwnRootNode(n) {
    // Added/removed nodes are subtree roots: our own UI is identified by the root itself.
    if (!n || n.nodeType !== 1) return false;
    if (n._xenhOwn === true) return true;
    if (n.id && n.id.startsWith('xenh-')) return true;
    if (n.hasAttribute && n.hasAttribute('data-xenh-own')) return true;
    return typeof n.matches === 'function' && n.matches(OWN_NODE_SEL);
  }

  function collectArticlesFromAddedNode(n, out) {
    if (n.nodeType !== 1) return;
    if (n.matches(ARTICLE_SEL)) {
      markArticleDirty(n);
      if (out) out.push(n);
      return;
    }
    if (!n.firstElementChild) return;
    const found = n.getElementsByTagName('article');
    for (let i = 0; i < found.length; i++) {
      if (found[i].getAttribute('data-testid') === 'tweet') {
        markArticleDirty(found[i]);
        if (out) out.push(found[i]);
      }
    }
  }

  let navEntryRefineRaf = 0;

  // Zero-flash synchronous pre-paint UI cleanup executed inside MutationObserver microtasks
  // (before browser Layout/Paint), eliminating the 250ms–2000ms flash window on page load & SPA swaps.
  function runImmediateUiCleanup(flags, addedArticles) {
    const cfg = state.config;
    if (flags.chrome) {
      if (leftNavCache && !leftNavCache.el) leftNavCache.at = 0;
      const leftHidden = cfg.hiddenSidebarItems;
      if (leftHidden && Object.keys(leftHidden).length > 0) {
        try {
          applySidebarItemHiding();
        } catch (_) {}
      }
      // Inject "增强设置" synchronously in the exact same pre-paint microtask as <nav> mounting
      // so it appears together with native nav items instead of waiting for page load / 250ms throttle.
      if (!cfg.hideNavControlPanelEntry) {
        const curEntry = document.getElementById('xenh-nav-entry');
        if (!curEntry || !curEntry.isConnected) {
          try {
            ensureControlPanelEntry();
            const inserted = document.getElementById('xenh-nav-entry');
            if (inserted && inserted.isConnected && !inserted.hasAttribute('data-xenh-measured') && !navEntryRefineRaf) {
              navEntryRefineRaf = requestAnimationFrame(() => {
                navEntryRefineRaf = 0;
                try {
                  ensureControlPanelEntry();
                } catch (_) {}
              });
            }
          } catch (_) {}
        }
      }
    }
    if (flags.sidebar || flags.chrome) {
      const rightHidden = cfg.hiddenRightSidebarItems;
      if (rightHidden && Object.keys(rightHidden).length > 0) {
        try {
          applyRightSidebarHiding();
        } catch (_) {}
      }
      if (cfg.hideWhatsHappeningAds) {
        try {
          applyWhatsHappeningAdHiding();
        } catch (_) {}
      }
    }
    if (flags.main || flags.chrome) {
      if (cfg.hideProfileVerifyUpsell && parseProfileRoute()) {
        try {
          applyProfileVerifyUpsellHiding();
        } catch (_) {}
      }
    }
    if (addedArticles && addedArticles.length > 0) {
      const hiddenBtns = cfg.hiddenTweetButtons;
      const hasHiddenBtns = Boolean(
        cfg.hideGrokExplainBtn || (hiddenBtns && Object.keys(hiddenBtns).length > 0)
      );
      if (hasHiddenBtns) {
        const hideGrok = Boolean(cfg.hideGrokExplainBtn || (hiddenBtns && hiddenBtns.grok_explain));
        for (let i = 0; i < addedArticles.length; i++) {
          const art = addedArticles[i];
          if (!art || !art.isConnected) continue;
          try {
            if (hideGrok) tagGrokExplainButton(art);
            const group = findActionGroup(art);
            if (group) tagActionButtonsInGroup(group);
          } catch (_) {}
        }
      }
    }
  }

  function handleMutations(mutations) {
    if (location.href !== lastHref) {
      onRouteMaybeChanged();
    }
    const primary = getPrimaryColumn();
    const sidebar = getSidebarColumn();
    const layers = getLayersRoot();
    const flags = { chrome: false, main: false, sidebar: false, layers: false };
    const cfg = state.config;
    const collectImmediateArticles = Boolean(
      cfg.hideGrokExplainBtn ||
        (cfg.hiddenTweetButtons && Object.keys(cfg.hiddenTweetButtons).length > 0)
    );
    const addedArticles = collectImmediateArticles ? [] : null;
    let any = false;

    for (const m of mutations) {
      const t = m.target;
      if (!t || t.nodeType !== 1 || !t.isConnected) continue;
      if (isOwnElement(t)) continue; // change inside our own UI

      let foreign = false;
      for (const n of m.addedNodes) {
        if (isOwnRootNode(n)) continue;
        foreign = true;
        collectArticlesFromAddedNode(n, addedArticles);
      }
      if (!foreign) {
        for (const n of m.removedNodes) {
          if (!isOwnRootNode(n)) {
            foreign = true;
            break;
          }
        }
      }
      if (!foreign) {
        // Only our own nodes were inserted / moved / removed. If React rebuilt part of a tweet
        // action bar, media lightbox, or sidebar nav and dropped our injected control, revisit
        // that region so the button is re-injected. All injectors are idempotent.
        if (m.removedNodes.length > 0) {
          const ownHost = t.closest(ARTICLE_SEL);
          if (ownHost) {
            markArticleDirty(ownHost);
          } else {
            let removedLightboxBtn = false;
            let removedNavEntry = false;
            let removedDrawerEntry = false;
            let removedFollowBar = false;
            for (const rn of m.removedNodes) {
              if (!isElementNode(rn) || rn._xenhSelfRemoved) continue;
              if (rn.getAttribute('data-xenh-lightbox-btn') === '1' && !rn.isConnected) {
                removedLightboxBtn = true;
              }
              if (rn.id === 'xenh-nav-entry' && !rn.isConnected) removedNavEntry = true;
              if (rn.id === 'xenh-drawer-entry' && !rn.isConnected) removedDrawerEntry = true;
              if (
                (rn.id === 'xenh-follow-filter-host' || rn.id === 'xenh-follow-subbar-host') &&
                !rn.isConnected
              ) {
                removedFollowBar = true;
              }
            }
            if (removedLightboxBtn && layers && layers.contains(t) && MEDIA_VIEWER_PATH_RE.test(location.pathname)) {
              flags.layers = true;
              any = true;
            }
            if (removedDrawerEntry) {
              flags.layers = true;
              any = true;
            }
            if (removedNavEntry && !state.config.hideNavControlPanelEntry) {
              flags.chrome = true;
              any = true;
            }
            if (
              removedFollowBar &&
              state.config.enableFollowFilterBar &&
              FOLLOW_ROUTE_RE.test(location.pathname)
            ) {
              flags.main = true;
              any = true;
            }
          }
        }
        continue;
      }

      any = true;
      const host = t.closest(ARTICLE_SEL);
      if (host) markArticleDirty(host);

      if (primary && primary.contains(t)) {
        flags.main = true;
      } else if (sidebar && sidebar.contains(t)) {
        flags.sidebar = true;
      } else if (layers && layers.contains(t)) {
        flags.layers = true;
      } else {
        flags.chrome = true; // header / nav / route-level container swaps
        // When React mounts primaryColumn / sidebarColumn / layers inside an ancestor (#react-root / <main>),
        // `t` contains those columns even though they don't contain `t` — flag them so hiding runs immediately.
        if (primary && nodeContains(t, primary)) flags.main = true;
        if (sidebar && nodeContains(t, sidebar)) flags.sidebar = true;
        if (layers && nodeContains(t, layers)) flags.layers = true;
      }
    }

    if (!any) {
      if (dirtyArticles.size > 0) scheduleArticleFlush();
      return;
    }
    runImmediateUiCleanup(flags, addedArticles);
    if (flags.main || (flags.chrome && FOLLOW_ROUTE_RE.test(location.pathname))) {
      followListDirty = true;
    }
    if (dirtyArticles.size > 0 || followListDirty) scheduleArticleFlush();
    schedulePagePass(flags);
  }

  // ---- Route / layout changes ----------------------------------------------------------------
  let lastHref = location.href;

  function onRouteMaybeChanged() {
    if (location.href === lastHref) return;
    lastHref = location.href;
    // Note: left-sidebar geometry does not change on SPA route switches, so do NOT bump layoutEpoch
    // here (avoiding forced reflow on every nav label); only clear action-bar kind metrics & sidebar container cache.
    actionBarMetricsCache.clear();
    cachedSidebarContents = null;
    if (!isInlineLikesViewRequested()) {
      deactivateInlineLikesView(null, { keepSectionHidden: false });
    }
    const followRoute = parseFollowRoute();
    handleFollowRouteTransition(followRoute);
    if (followRoute) {
      followListDirty = true;
      scheduleArticleFlush();
    } else if (followFilterWasActive) {
      applyFollowListFilter();
    }
    schedulePagePass({ full: true });
  }

  let resizeTimer = 0;
  function onResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeTimer = 0;
      layoutEpoch++;
      if (FOLLOW_ROUTE_RE.test(location.pathname)) applyFollowListFilter();
      schedulePagePass({ chrome: true, sidebar: true });
    }, 150);
  }

  function installRouteWatchers() {
    window.addEventListener('popstate', onRouteMaybeChanged);
    window.addEventListener('hashchange', onRouteMaybeChanged);
    // Navigation API (Chromium & Firefox 147+) reports SPA navigations immediately without patching history.
    let hasNavApi = false;
    try {
      const winNav = window.navigation;
      const navApi = winNav || (pageWin && pageWin.navigation);
      if (navApi && typeof navApi.addEventListener === 'function') {
        const cb = navApi === winNav ? () => onRouteMaybeChanged() : exportToPage(() => onRouteMaybeChanged());
        navApi.addEventListener('navigatesuccess', cb);
        hasNavApi = true;
      }
    } catch (_) {}
    if (!hasNavApi) {
      // On Firefox ESR / older Firefox without Navigation API, also check right after SPA link clicks
      document.addEventListener(
        'click',
        (e) => {
          const target = e.target;
          if (!isElementNode(target) || !target.closest('a[href^="/"]')) return;
          setTimeout(onRouteMaybeChanged, 70);
          setTimeout(onRouteMaybeChanged, 220);
        },
        true
      );
    }
    // Fallback / Firefox: cheap string comparison poll (paused in background tabs).
    setInterval(() => {
      if (document.visibilityState === 'visible') onRouteMaybeChanged();
    }, hasNavApi ? 600 : 250);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        onRouteMaybeChanged();
        checkActiveAccountChanged();
      }
    });
  }

  // ---- Early style injection (prevents flash of hidden UI) -----------------------------------
  let stylesInjected = false;
  let injectedStyleNode = null;
  let injectedStyleWasConnected = false;
  let earlyHideStyleNode = null;

  function ensureSyncEarlyHideStyle() {
    if (!document.documentElement) return;
    if (earlyHideStyleNode && earlyHideStyleNode.isConnected) return;
    const existing = document.getElementById('xenh-early-hide');
    if (existing) {
      earlyHideStyleNode = existing;
      return;
    }
    try {
      const st = document.createElement('style');
      st.id = 'xenh-early-hide';
      st.setAttribute('data-xenh-own', '1');
      st.textContent = buildEarlyHideCss();
      (document.head || document.documentElement).appendChild(st);
      earlyHideStyleNode = st;
    } catch (_) {}
  }

  function injectStylesOnce() {
    if (!document.documentElement) return;
    if (stylesInjected) {
      if (injectedStyleWasConnected && injectedStyleNode && !injectedStyleNode.isConnected) {
        // Style element was previously connected but removed from DOM; re-inject below.
        stylesInjected = false;
      } else {
        if (!(injectedStyleNode && injectedStyleNode.isConnected)) {
          ensureSyncEarlyHideStyle();
        }
        return;
      }
    }
    try {
      const node = injectStyles();
      injectedStyleNode = isElementNode(node) ? node : document.getElementById('xenh-styles');
      injectedStyleWasConnected = Boolean(injectedStyleNode && injectedStyleNode.isConnected);
      stylesInjected = true;
      // When GM_addStyle is async/deferred (e.g. Chromium MV3 insertCSS), it returns null or a
      // detached element; mirror the pure-CSS hiding block synchronously to guarantee 0ms anti-flash.
      if (!injectedStyleWasConnected) {
        ensureSyncEarlyHideStyle();
      } else if (earlyHideStyleNode && earlyHideStyleNode.parentNode) {
        earlyHideStyleNode.parentNode.removeChild(earlyHideStyleNode);
        earlyHideStyleNode = null;
      }
    } catch (_) {
      ensureSyncEarlyHideStyle();
    }
  }

  let singletonAborted = false;
  let domFeaturesInitialized = false;
  let earlyBootObserver = null;

  function claimOrVerifyDomSingleton() {
    if (singletonAborted) return false;
    const root = document.documentElement;
    if (!root) return true;
    const curToken = root.getAttribute('data-xenh-instance');
    if (curToken && curToken !== INSTANCE_TOKEN) {
      singletonAborted = true;
      return false;
    }
    if (!curToken && !stylesInjected && hasLegacyEnhancerStylesInDom()) {
      singletonAborted = true;
      try {
        console.warn(
          `[X-Enhancer] Duplicate legacy instance detected during DOM bootstrap; aborting v${SCRIPT_VERSION} to prevent sidebar/UI conflicts.`
        );
      } catch (_) {}
      return false;
    }
    if (curToken !== INSTANCE_TOKEN) {
      try {
        root.setAttribute('data-xenh-instance', INSTANCE_TOKEN);
      } catch (_) {}
    }
    return true;
  }

  function initDomFeatures() {
    if (singletonAborted || domFeaturesInitialized) return;
    if (!document.body) {
      setTimeout(initDomFeatures, 50);
      return;
    }
    domFeaturesInitialized = true;
    if (earlyBootObserver) {
      try {
        earlyBootObserver.disconnect();
      } catch (_) {}
      earlyBootObserver = null;
    }
    injectStylesOnce();
    syncRootConfigClasses();
    installTooltipDelegation();
    installFollowClickTracker();
    // Lazy-mount volume sync listeners only when the inline Likes feature is enabled
    if (state.config.restoreProfileLikesTab) {
      ensureVideoVolumeSyncInstalled();
    }

    const observer = new MutationObserver(handleMutations);
    observer.observe(document.body, { childList: true, subtree: true });

    // Apply immediate pre-paint UI cleanup on any already-parsed DOM before first scheduled pass
    runImmediateUiCleanup({ chrome: true, main: true, sidebar: true });

    // Only close modal on Escape while it is open (capture + stopPropagation so native X modals stay intact)
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          if (document.getElementById('xenh-confirm-backdrop')) {
            e.preventDefault();
            e.stopPropagation();
            closeConfirmDialog();
          } else if (state.panelOpen) {
            e.preventDefault();
            e.stopPropagation();
            closeControlPanel();
          }
        }
      },
      true
    );

    // Resize listener to keep sidebar expanded/compact state in sync
    window.addEventListener('resize', onResize);

    // Re-measure layout-dependent UI once web fonts / the full page have loaded.
    const bumpLayout = () => {
      layoutEpoch++;
      actionBarMetricsCache.clear();
      blockBtnStyleCache = null;
      schedulePagePass({ full: true });
    };
    window.addEventListener('load', bumpLayout, { once: true });
    try {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(bumpLayout, () => {});
    } catch (_) {}

    // SPA route change watcher (no history.pushState monkey-patching for full Firefox/Zen safety)
    installRouteWatchers();

    // Multi-tab config & block history sync
    const applyExternalConfig = (rawVal) => {
      try {
        const parsed = typeof rawVal === 'string' ? JSON.parse(rawVal) : rawVal;
        if (!parsed || typeof parsed !== 'object') return;
        mergeConfigInto(state.config, parsed);
        onConfigChanged('all', { remote: true });
      } catch (_) {}
    };

    const applyRemoteAccountSyncMap = () => {
      const incoming = loadAccountSyncMap();
      if (!state.syncRunning) {
        state.accountSyncMap = incoming;
      } else {
        // Merge incoming synced/skipped keys in place so an active sync loop doesn't lose progress
        for (const [acctUid, rRec] of Object.entries(incoming)) {
          if (!rRec || typeof rRec !== 'object') continue;
          const localRec = ensureAccountSyncRecord(acctUid);
          if (!localRec) continue;
          if (!localRec.handle && rRec.handle) localRec.handle = String(rRec.handle);
          if (rRec.syncedIds && typeof rRec.syncedIds === 'object') {
            Object.assign(localRec.syncedIds, rRec.syncedIds);
          }
          if (rRec.skippedIds && typeof rRec.skippedIds === 'object') {
            Object.assign(localRec.skippedIds, rRec.skippedIds);
          }
        }
      }
      // Keep current tab's blockedUserIds in sync so sibling tabs never re-queue duplicate blocks
      const curUid = getLoggedInUserId();
      const curRec = curUid ? state.accountSyncMap[curUid] : null;
      if (curRec && curRec.syncedIds) {
        const newlySynced = new Set();
        for (const uid of Object.keys(curRec.syncedIds)) {
          if (!state.blockedUserIds.has(uid) && !state.unblockedInSession.has(uid)) {
            state.blockedUserIds.add(uid);
            newlySynced.add(uid);
          }
        }
        if (newlySynced.size > 0) hideTweetsByUserIdsInDom(newlySynced);
      }
      requestPanelRender({ tab: 'ads' });
    };

    const handleRemoteKeyUpdate = (key, rawNewVal) => {
      if (key === CONFIG_KEY) {
        const val = rawNewVal !== undefined ? rawNewVal : storageGetRaw(CONFIG_KEY);
        if (val !== undefined) applyExternalConfig(val);
      } else if (key === HISTORY_KEY) {
        state.blockHistory = loadBlockHistory();
        const curUid = getLoggedInUserId();
        if (curUid) {
          const added = new Set();
          for (const h of state.blockHistory) {
            if (h && h.userId && (!h.accountUid || String(h.accountUid) === curUid)) {
              const uid = String(h.userId);
              if (!state.blockedUserIds.has(uid) && !state.unblockedInSession.has(uid)) {
                state.blockedUserIds.add(uid);
                added.add(uid);
              }
            }
          }
          if (added.size > 0) hideTweetsByUserIdsInDom(added);
        }
        requestPanelRender({ tab: 'ads' });
      } else if (key === SHARED_AD_POOL_KEY) {
        state.sharedAdBlockPool = loadSharedAdPool();
        requestPanelRender({ tab: 'ads' });
        if (document.visibilityState === 'visible') {
          maybeAutoSyncCurrentAccount();
        }
      } else if (key === ACCOUNT_SYNC_MAP_KEY) {
        applyRemoteAccountSyncMap();
      } else if (key === RATE_LIMIT_STORE_KEY) {
        state.rateLimitStore = loadRateLimitStore();
        requestPanelRender({ tab: 'ratelimit' });
        scheduleRateLimitTick();
      } else if (key === DOWNLOADED_MEDIA_KEY) {
        state.downloadedMediaSet = loadDownloadedMediaSet();
        state.downloadedMediaEpoch++;
        scheduleScan({ full: true });
      }
    };

    let hasGmListener = false;
    try {
      if (typeof GM_addValueChangeListener === 'function') {
        GM_addValueChangeListener(CONFIG_KEY, (_name, _oldVal, newVal, remote) => {
          if (remote) handleRemoteKeyUpdate(CONFIG_KEY, newVal);
        });
        GM_addValueChangeListener(HISTORY_KEY, (_name, _oldVal, _newVal, remote) => {
          if (remote) handleRemoteKeyUpdate(HISTORY_KEY);
        });
        GM_addValueChangeListener(SHARED_AD_POOL_KEY, (_name, _oldVal, _newVal, remote) => {
          if (remote) handleRemoteKeyUpdate(SHARED_AD_POOL_KEY);
        });
        GM_addValueChangeListener(ACCOUNT_SYNC_MAP_KEY, (_name, _oldVal, _newVal, remote) => {
          if (remote) handleRemoteKeyUpdate(ACCOUNT_SYNC_MAP_KEY);
        });
        GM_addValueChangeListener(RATE_LIMIT_STORE_KEY, (_name, _oldVal, _newVal, remote) => {
          if (remote) handleRemoteKeyUpdate(RATE_LIMIT_STORE_KEY);
        });
        GM_addValueChangeListener(DOWNLOADED_MEDIA_KEY, (_name, _oldVal, _newVal, remote) => {
          if (remote) handleRemoteKeyUpdate(DOWNLOADED_MEDIA_KEY);
        });
        hasGmListener = true;
      }
    } catch (_) {}

    // localStorage `storage` events are only a fallback for managers without GM value listeners;
    // listening to both made every remote change apply twice. Also handles opaque SYNC_PING_KEY pings.
    if (!hasGmListener) {
      window.addEventListener('storage', (e) => {
        if (!e || !e.key) return;
        if (e.key === SYNC_PING_KEY && typeof e.newValue === 'string') {
          const parts = e.newValue.split(':');
          const pingKey = parts[0] || '';
          const sender = parts[2] || '';
          if (pingKey && sender !== TAB_INSTANCE_ID) {
            handleRemoteKeyUpdate(pingKey);
          }
          return;
        }
        if (e.key === CONFIG_KEY && e.newValue) {
          handleRemoteKeyUpdate(CONFIG_KEY, e.newValue);
        } else if (
          e.key === HISTORY_KEY ||
          e.key === SHARED_AD_POOL_KEY ||
          e.key === ACCOUNT_SYNC_MAP_KEY ||
          e.key === RATE_LIMIT_STORE_KEY ||
          e.key === DOWNLOADED_MEDIA_KEY
        ) {
          handleRemoteKeyUpdate(e.key);
        }
      });
    }

    // Periodically check for SPA account switch (paused in hidden background tabs)
    checkActiveAccountChanged();
    scheduleRateLimitTick();
    setInterval(() => {
      if (document.visibilityState === 'visible') checkActiveAccountChanged();
    }, 3500);

    schedulePagePass({ full: true });
  }

  // P5: styles + root classes as early as possible (we run at document-start), and start observing
  // as soon as <html> and <body> appear (even before DOMContentLoaded) so hidden nav items,
  // right sidebar modules, promotions, and tweet buttons never flash before being hidden.
  function bootstrapEarly() {
    if (document.documentElement) {
      if (!claimOrVerifyDomSingleton()) {
        if (earlyBootObserver) {
          try {
            earlyBootObserver.disconnect();
          } catch (_) {}
          earlyBootObserver = null;
        }
        return true;
      }
      injectStylesOnce();
      syncRootConfigClasses();
    }
    if (document.body) {
      initDomFeatures();
      return true;
    }
    return false;
  }

  if (!bootstrapEarly()) {
    try {
      if (typeof MutationObserver === 'function') {
        earlyBootObserver = new MutationObserver(() => {
          bootstrapEarly();
        });
        earlyBootObserver.observe(document.documentElement || document, {
          childList: true,
          subtree: true,
        });
      }
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => bootstrapEarly(), { once: true });
  } else {
    bootstrapEarly();
  }
})();
