// ==UserScript==
// @name               X (Twitter) Enhancer Suite — Masonry View Library
// @name:zh-CN         X (Twitter) 实用增强套件 — 瀑布视图库
// @name:zh-TW         X (Twitter) 實用增強套件 — 瀑布檢視庫
// @name:ja            X (Twitter) 実用拡張スイート — メイソンリー表示ライブラリ
// @name:ko            X (Twitter) 실용 확장 스위트 — 메이슨리 보기 라이브러리
// @name:es            X (Twitter) Suite de Mejoras — Biblioteca Vista Masonry
// @namespace          https://greasyfork.org/users/1672847
// @version            3.5.2
// @description        Companion Masonry View module for X (Twitter) Enhancer Suite. Loaded via @require and not meant to be installed standalone.
// @description:zh-CN  X (Twitter) 实用增强套件配套的瀑布视图模块，通过 @require 加载，无需单独安装。
// @description:zh-TW  X (Twitter) 實用增強套件配套的瀑布檢視模組，透過 @require 載入，無需單獨安裝。
// @description:ja     X (Twitter) 実用拡張スイート専用のメイソンリー表示ライブラリです。@require で読み込まれるため単体インストールは不要です。
// @description:ko     X (Twitter) 실용 확장 스위트 전용 메이슨리 보기 라이브러리입니다. @require로 로드되며 단독 설치는 필요하지 않습니다.
// @description:es     Módulo complementario de Vista Masonry para X (Twitter) Suite de Mejoras. Se carga mediante @require y no debe instalarse por separado.
// @author             CDOccc
// @license            MIT
// @homepageURL        https://github.com/CDOccc/x-enhancer
// @supportURL         https://github.com/CDOccc/x-enhancer/issues
// ==/UserScript==

const __XENH_MASONRY_LIB_PRIVATE__ = (function () {
'use strict';

const LIB_API_VERSION = 1;
const LIB_VERSION = '3.5.2';

function buildMasonryCss() {
    return `
      /* =========================================================================
       * Masonry Feed View (Phase 1A/1B — Classic X Ultrawide Virtualized Grid)
       * ========================================================================= */
      /* Non-destructive native section collapse (never display:none or content-visibility:hidden) */
      [data-xenh-masonry-hidden-section="1"],
      html.xenh-masonry-transitioning :is([data-testid="primaryColumn"], main:not([role])) section:not(#xenh-masonry-host):not(#xenh-profile-likes-feed):not([data-xenh-masonry-keep-empty="1"]):not(:has(#xenh-masonry-host, #xenh-profile-likes-feed)):not(#xenh-masonry-host *):not(#xenh-profile-likes-feed *) {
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
      html.xenh-masonry-scroll-lock,
      html.xenh-masonry-scroll-lock body {
        overflow: hidden !important;
        height: 100vh !important;
        overscroll-behavior: none !important;
      }
      html.xenh-masonry-scroll-lock {
        scrollbar-gutter: auto !important;
      }
      html.xenh-masonry-scroll-lock [data-xenh-masonry-scroller="1"] {
        height: 100vh !important;
        max-height: 100vh !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        overflow-anchor: none !important;
        scrollbar-gutter: stable both-edges;
        align-items: flex-start !important;
      }
      html.xenh-masonry-scroll-lock [data-xenh-masonry-scroller="1"] main[role="main"] {
        min-height: 100vh !important;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
      }
      html.xenh-masonry-scroll-lock:not(.xenh-masonry-stacked) [data-xenh-masonry-scroller="1"] header[role="banner"] {
        position: sticky !important;
        top: 0 !important;
        height: 100vh !important;
        z-index: 40 !important;
      }
      html.xenh-masonry-scroll-lock:not(.xenh-masonry-stacked) [data-xenh-masonry-scroller="1"] header[role="banner"] > div {
        height: 100% !important;
      }
      html.xenh-masonry-scroll-lock:not(.xenh-masonry-stacked) [data-xenh-masonry-scroller="1"] header[role="banner"] > div > div {
        position: relative !important;
        top: 0 !important;
        height: 100% !important;
      }
      html.xenh-masonry-scroll-lock main[data-xenh-masonry-scroller="1"] {
        align-items: stretch !important;
        height: 100vh !important;
        max-height: 100vh !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        overflow-anchor: none !important;
        scrollbar-gutter: stable;
      }
      /* New X (x-web) full-viewport scroller: outer wrapper spans 100vw so mouse wheel
         scrolling works everywhere (left margin, nav rail, feed, right sidebar & right margin). */
      html.xenh-masonry-scroll-lock div[data-xenh-masonry-scroller="1"]:has(> div > div > main:not([role])) {
        width: 100% !important;
        max-width: none !important;
        margin-inline: 0 !important;
        align-items: stretch !important;
      }
      html.xenh-masonry-scroll-lock div[data-xenh-masonry-scroller="1"] > div:has(> div > main:not([role])) {
        flex: 1 0 auto !important;
      }
      html.xenh-masonry-scroll-lock div[data-xenh-masonry-scroller="1"] main:not([role]) {
        align-items: stretch !important;
        min-height: 100vh !important;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
      }
      /* x-web nests main and aside in a 600px + 424px grid. Resize the
         tracks as well as main, or ancestor clipping hides whole columns. */
      html.xenh-masonry-wide-std div:not([data-xenh-masonry-scroller="1"]):has(> div > div > main:not([role])) {
        max-width: calc(var(--xenh-masonry-left-w, var(--xenh-masonry-nav-w, 256px)) + var(--xenh-masonry-primary-w) + var(--xenh-masonry-right-w, 0px)) !important;
        margin-inline: auto !important;
      }
      html.xenh-masonry-wide-std div:has(> div > main:not([role])) {
        grid-template-columns: var(--xenh-masonry-nav-w) minmax(0, 1fr) !important;
        box-sizing: border-box !important;
        width: 100% !important;
        max-width: calc(var(--xenh-masonry-left-w, var(--xenh-masonry-nav-w, 256px)) + var(--xenh-masonry-primary-w) + var(--xenh-masonry-right-w, 0px)) !important;
        margin-inline: auto !important;
        padding-inline-start: calc(var(--xenh-masonry-left-w, var(--xenh-masonry-nav-w, 256px)) - var(--xenh-masonry-nav-w)) !important;
        padding-inline-end: calc(var(--xenh-masonry-right-w, 0px) - var(--xenh-masonry-sidebar-w, 0px)) !important;
      }
      html.xenh-masonry-wide-std div:has(> main:not([role])) {
        grid-template-columns: minmax(0, 1fr) !important;
        min-width: 0 !important;
      }
      html.xenh-masonry-wide-std.xenh-masonry-show-sidebar div:has(> main:not([role])) {
        grid-template-columns: var(--xenh-masonry-primary-w) var(--xenh-masonry-sidebar-w, 398px) !important;
      }
      html.xenh-masonry-wide-std:not(.xenh-masonry-show-sidebar) main:not([role]) ~ aside {
        display: none !important;
      }
      html.xenh-masonry-wide-std.xenh-masonry-show-sidebar main:not([role]) ~ aside {
        display: flex !important;
        min-width: 0 !important;
        width: 100% !important;
      }
      /* Native-parity bidirectional sticky right sidebar inside the masonry scroll root
         (both Classic X [data-testid="sidebarColumn"] and New X x-web aside).
         CSS variables + !important override stale window.scrollY=0 inline styles from native X
         without mutating or fighting native inline attributes. */
      html.xenh-masonry-scroll-lock.xenh-masonry-show-sidebar [data-xenh-masonry-scroller="1"] [data-xenh-masonry-sb-wrap="1"] {
        height: 100% !important;
        min-height: var(--xenh-masonry-sb-min-h, 0px) !important;
      }
      html.xenh-masonry-scroll-lock.xenh-masonry-show-sidebar [data-xenh-masonry-scroller="1"] [data-xenh-masonry-sb-spacer="1"] {
        margin-top: var(--xenh-masonry-sb-mt, 0px) !important;
      }
      html.xenh-masonry-scroll-lock.xenh-masonry-show-sidebar [data-xenh-masonry-scroller="1"] [data-xenh-masonry-sb-content="1"] {
        position: sticky !important;
        top: var(--xenh-masonry-sb-top, 0px) !important;
        bottom: var(--xenh-masonry-sb-bottom, auto) !important;
      }
      html.xenh-masonry-scroll-lock.xenh-masonry-show-sidebar main:not([role])[data-xenh-masonry-scroller="1"] ~ aside {
        height: 100vh !important;
        max-height: 100vh !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        overscroll-behavior: contain !important;
        scrollbar-width: none;
      }
      html.xenh-masonry-scroll-lock.xenh-masonry-show-sidebar main:not([role])[data-xenh-masonry-scroller="1"] ~ aside::-webkit-scrollbar {
        display: none;
      }
      html.xenh-masonry-scroll-lock.xenh-masonry-show-sidebar main:not([role])[data-xenh-masonry-scroller="1"] ~ aside > div {
        height: auto !important;
        min-height: 0 !important;
      }
      html.xenh-masonry-scroll-lock.xenh-masonry-show-sidebar main:not([role])[data-xenh-masonry-scroller="1"] ~ aside > div > div {
        position: static !important;
        top: auto !important;
        bottom: auto !important;
      }
      html.xenh-masonry-scroll-lock.xenh-masonry-show-sidebar main:not([role])[data-xenh-masonry-scroller="1"] ~ aside > div > div:empty {
        margin-top: 0 !important;
      }
      html.xenh-masonry-wide-std main:not([role]) div[data-xenh-masonry-ancestor="1"],
      html.xenh-masonry-wide-std main:not([role]) div:has(#xenh-masonry-host),
      html.xenh-masonry-wide-std main:not([role]) div:has(> #xenh-profile-likes-feed),
      html.xenh-masonry-wide-std main:not([role]) #xenh-masonry-host {
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        align-self: stretch !important;
      }
      html.xenh-masonry-wide-std:not(.xenh-masonry-stacked) header[role="banner"] {
        flex: 1 0 var(--xenh-masonry-left-w, 275px) !important;
        align-items: flex-end !important;
      }
      html.xenh-masonry-wide-std main[role="main"] {
        flex: 1 1 calc(var(--xenh-masonry-primary-w, 100%) + var(--xenh-masonry-right-w, 0px)) !important;
        align-items: flex-start !important;
        min-width: 0 !important;
      }
      /* Classic X stacks its mobile header above the timeline. */
      html.xenh-masonry-wide-std.xenh-masonry-stacked :is(header[role="banner"], main[role="main"]) {
        align-self: stretch !important;
      }
      html.xenh-masonry-wide-std.xenh-masonry-stacked main[role="main"] {
        flex: 1 1 auto !important;
        align-items: center !important;
      }
      html.xenh-masonry-wide-std main[role="main"] > div:has([data-testid="primaryColumn"]),
      html.xenh-masonry-wide-std main[role="main"] > div > div:has([data-testid="primaryColumn"]),
      html.xenh-masonry-wide-std main[role="main"] > div > div > div:has([data-testid="primaryColumn"]) {
        width: var(--xenh-masonry-shell-w, 100%) !important;
        max-width: var(--xenh-masonry-shell-w, none) !important;
        min-width: 0 !important;
      }
      html.xenh-masonry-wide-std main:not([role]),
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] {
        width: var(--xenh-masonry-primary-w, 100%) !important;
        max-width: var(--xenh-masonry-primary-w, none) !important;
        min-width: 0 !important;
        flex-grow: 0 !important;
        flex-shrink: 0 !important;
      }
      html.xenh-masonry-wide-std.xenh-masonry-full-bleed [data-testid="primaryColumn"] {
        border-inline-end-color: transparent !important;
      }
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] > div,
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] > div > div,
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] > div > div > div,
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] > div > div > div > div {
        max-width: none !important;
        width: 100% !important;
        min-width: 0 !important;
      }
      html.xenh-masonry-wide-std:not(.xenh-masonry-show-sidebar) [data-testid="sidebarColumn"] {
        display: none !important;
      }
      html.xenh-masonry-wide-std.xenh-masonry-show-sidebar [data-testid="sidebarColumn"] {
        margin-right: 0 !important;
        flex-shrink: 0 !important;
      }
      /* x-web shares the photo's parent with the tabs and timeline. Only
         constrain the photo and its static profile siblings before the feed
         (unless Compact Profile Header is active on this profile). */
      html.xenh-masonry-wide-std main:not([role]) :is(
        form:has(textarea, [contenteditable="true"]),
        a[href$="/header_photo"]:not([data-xenh-cp-banner="1"]),
        a[href$="/header_photo"]:not([data-xenh-cp-banner="1"]) ~ div:not(#xenh-masonry-host):not(#xenh-profile-likes-feed):not(:has(section, [role="tablist"], #xenh-masonry-host, #xenh-profile-likes-feed)):not([data-xenh-cp-info-outer="1"]):not([data-xenh-cp-cta="1"])
      ):not(article *, section *, #xenh-masonry-host *, #xenh-profile-likes-feed *),
      html.xenh-masonry-wide-std main:not([role]) [data-xenh-masonry-profile-hdr="1"]:not([data-xenh-cp-classic="1"]):not([data-xenh-cp-container="1"]),
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] [data-xenh-masonry-profile-hdr="1"]:not([data-xenh-cp-classic="1"]):not([data-xenh-cp-container="1"]),
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] > div > div:has([data-testid="tweetTextarea_0"], [data-testid="tweetButtonInline"]):not(:has(section, #xenh-masonry-host, #xenh-profile-likes-feed)),
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] [data-xenh-masonry-home-composer="1"] {
        max-width: 760px !important;
        width: 100% !important;
        margin-left: auto !important;
        margin-right: auto !important;
      }

      /* Keep page-level tab bars centered at native X width (~600px) while preserving full-width
         sticky backdrop and bottom hairline border */
      html.xenh-masonry-wide-std [data-xenh-masonry-tabrow="1"] {
        justify-content: center !important;
      }
      html.xenh-masonry-wide-std [data-xenh-masonry-tabrow-border="1"] {
        border-bottom: var(--xenh-masonry-tabrow-border) !important;
      }
      html.xenh-masonry-wide-std [data-xenh-masonry-tabrow-border="1"] > * {
        border-bottom-color: transparent !important;
      }
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] [data-xenh-masonry-tabslot="1"],
      html.xenh-masonry-wide-std main:not([role]) [data-xenh-masonry-tabslot="1"] {
        flex: 1 1 0% !important;
        width: auto !important;
        max-width: var(--xenh-masonry-tabslot-max, 550px) !important;
        min-width: 0 !important;
      }
      html.xenh-masonry-wide-std [data-testid="primaryColumn"] [data-xenh-masonry-tabinner="1"],
      html.xenh-masonry-wide-std main:not([role]) [data-xenh-masonry-tabinner="1"] {
        max-width: min(100%, var(--xenh-masonry-tabinner-max, 598px)) !important;
        width: 100% !important;
        margin-left: auto !important;
        margin-right: auto !important;
      }

      /* Maximize canvas: collapse left nav to 62px icon rail hugging feed left edge, hover expands fixed overlay */
      html.xenh-masonry-wide-max:not(.xenh-masonry-stacked) header[role="banner"] {
        min-width: 62px !important;
        align-items: flex-end !important;
      }
      html.xenh-masonry-wide-max:not(.xenh-masonry-stacked) header[role="banner"] > div {
        width: 62px !important;
        min-width: 62px !important;
        max-width: 62px !important;
        overflow: visible !important;
      }
      html.xenh-masonry-wide-max:not(.xenh-masonry-stacked) header[role="banner"] > div > div {
        width: 62px !important;
        overflow: hidden !important;
        z-index: 40 !important;
        transition: none !important;
      }
      html.xenh-masonry-wide-max.xenh-masonry-nav-anim:not(.xenh-masonry-stacked) header[role="banner"] > div > div {
        transition: width 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease !important;
      }
      html.xenh-masonry-wide-max:not(.xenh-masonry-stacked) header[role="banner"] > div > div:not(:hover) a[data-testid="SideNav_NewTweet_Button"] {
        width: 46px !important;
        min-width: 46px !important;
        max-width: 46px !important;
        padding: 0 !important;
        overflow: hidden !important;
      }
      html.xenh-masonry-wide-max:not(.xenh-masonry-stacked) header[role="banner"] > div > div:hover {
        width: var(--xenh-masonry-nav-expanded-w, 275px) !important;
        overflow: visible !important;
        background-color: var(--xenh-masonry-nav-bg, rgba(0, 0, 0, 0.94)) !important;
        box-shadow: 8px 0 28px rgba(0, 0, 0, 0.35) !important;
      }
      html.xenh-masonry-wide-max:not(.xenh-masonry-stacked) header[role="banner"] > div > div:hover > div {
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
      /* New X (x-web): collapse native rail via --x-sidebar-expanded, expand as overlay on hover */
      html.xenh-masonry-wide-max div:has(> div > main:not([role])) > div:has(nav):not(:has(main)) {
        width: var(--xenh-masonry-nav-w, 72px) !important;
        min-width: var(--xenh-masonry-nav-w, 72px) !important;
        max-width: var(--xenh-masonry-nav-w, 72px) !important;
        overflow: visible !important;
        position: relative !important;
        z-index: 40 !important;
      }
      html.xenh-masonry-wide-max div:has(> div > main:not([role])) > div:has(nav):not(:has(main)) > div {
        --x-sidebar-open: 0 !important;
        --x-sidebar-expanded: 0 !important;
        width: calc(var(--xenh-masonry-nav-w, 72px) + (var(--xenh-masonry-nav-expanded-w, 256px) - var(--xenh-masonry-nav-w, 72px)) * var(--x-sidebar-expanded, 0)) !important;
        z-index: 40 !important;
        transition: none !important;
      }
      html.xenh-masonry-wide-max.xenh-masonry-nav-anim div:has(> div > main:not([role])) > div:has(nav):not(:has(main)) > div {
        transition: --x-sidebar-expanded 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease !important;
      }
      html.xenh-masonry-wide-max div:has(> div > main:not([role])) > div:has(nav):not(:has(main)) > div:is(:hover, :has([aria-expanded="true"])) {
        --x-sidebar-open: 1 !important;
        --x-sidebar-expanded: 1 !important;
        background-color: var(--xenh-masonry-nav-bg, rgba(0, 0, 0, 0.94)) !important;
        box-shadow: 8px 0 28px rgba(0, 0, 0, 0.35) !important;
      }
      html.xenh-masonry-wide-max div:has(> div > main:not([role])) > div:has(nav):not(:has(main)) > div:is(:hover, :has([aria-expanded="true"])) #xenh-nav-entry.xenh-baseui-nav {
        width: calc(48px + (100% - 48px) * var(--x-sidebar-expanded, 1)) !important;
      }
      html.xenh-masonry-wide-max div:has(> div > main:not([role])) > div:has(nav):not(:has(main)) > div:is(:hover, :has([aria-expanded="true"])) #xenh-nav-entry.xenh-baseui-nav .xenh-nav-label {
        display: inline-flex !important;
        max-width: calc(200px * var(--x-sidebar-expanded, 1)) !important;
        opacity: var(--x-sidebar-expanded, 1) !important;
        padding-inline-start: calc(20px * var(--x-sidebar-expanded, 1)) !important;
        padding-inline-end: calc(12px * var(--x-sidebar-expanded, 1)) !important;
      }

      /* Masonry Host, Root & Footer Button */
      #xenh-masonry-host {
        display: block !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        align-self: stretch !important;
        justify-self: stretch !important;
        box-sizing: border-box !important;
      }
      .xenh-masonry-root {
        --xenh-text: var(--mc-text);
        --xenh-muted: var(--mc-muted);
        --xenh-border: var(--mc-border);
        font-size: 15px;
        line-height: 20px;
        width: 100%;
        box-sizing: border-box;
        color: var(--xenh-text, rgb(231, 233, 234));
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        overflow-anchor: none;
      }
      .xenh-masonry-root.is-empty-native {
        display: none !important;
      }
      .xenh-masonry-root.is-x-web {
        font-family: XEmojiOverrides, TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      .xenh-masonry-root.is-x-web[data-theme="dark"] {
        --xenh-text: #fff;
        --xenh-muted: #999;
        --xenh-border: rgba(255, 255, 255, .2);
      }
      .xenh-masonry-tb-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 14px;
        border-radius: 9999px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: transparent;
        color: var(--xenh-text, rgb(231, 233, 234));
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
      }
      .xenh-masonry-tb-btn:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.1));
      }

      /* Masonry New Posts Sticky Pill (in-flow top strip prevents blocking Row 0 controls; scroll-compensated when mid-feed) */
      .xenh-masonry-newposts-slot {
        position: sticky;
        top: var(--xenh-masonry-sticky-top, 58px);
        height: auto;
        min-height: 52px;
        padding: 8px 0;
        box-sizing: border-box;
        overflow: visible;
        z-index: 15;
        display: flex;
        justify-content: center;
        align-items: center;
        pointer-events: none;
      }
      @keyframes xenhMasonryPillIn {
        from { opacity: 0; transform: translateY(-4px) scale(0.92); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes xenhMasonrySpin {
        to { transform: rotate(360deg); }
      }
      .xenh-masonry-newposts-slot:empty {
        display: none;
      }
      .xenh-masonry-newposts-pill.is-refreshing {
        cursor: default;
        padding: 0 16px 0 12px;
        pointer-events: none;
      }
      .xenh-masonry-newposts-spin {
        width: 15px;
        height: 15px;
        border-radius: 50%;
        border: 2px solid currentColor;
        border-top-color: transparent;
        opacity: 0.85;
        flex-shrink: 0;
        animation: xenhMasonrySpin 0.75s linear infinite;
      }
      .xenh-masonry-newposts-pill {
        pointer-events: auto;
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        height: 36px;
        max-width: calc(100% - 24px);
        padding: 0 18px 0 8px;
        border-radius: 9999px;
        border: 1px solid transparent;
        background: var(--xenh-m-np-bg, rgba(0, 0, 0, 0.72));
        color: var(--xenh-m-np-fg, rgb(209, 209, 209));
        font-family: inherit;
        font-size: 15px;
        font-weight: 500;
        line-height: 20px;
        white-space: nowrap;
        cursor: pointer;
        box-shadow: var(--xenh-m-np-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 0.5px rgba(255, 255, 255, 0.24), 0 2px 24px -4px rgba(255, 255, 255, 0.28));
        backdrop-filter: blur(14px) saturate(1.8);
        -webkit-backdrop-filter: blur(14px) saturate(1.8);
        transition: background-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease, transform 0.14s ease;
        animation: xenhMasonryPillIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .xenh-masonry-newposts-pill:hover {
        background: var(--xenh-m-np-bg-hover, rgba(20, 20, 20, 0.82));
        color: var(--xenh-m-np-fg-hover, #ffffff);
        box-shadow: var(--xenh-m-np-shadow-hover, inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 0 0 0.5px rgba(255, 255, 255, 0.3), 0 2px 28px -4px rgba(255, 255, 255, 0.34));
      }
      .xenh-masonry-newposts-pill:active {
        transform: scale(0.96);
      }
      .xenh-masonry-newposts-chev {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-inline-end: -3px;
        flex-shrink: 0;
        color: var(--xenh-m-np-chev, #999999);
        transition: color 0.2s ease;
      }
      .xenh-masonry-newposts-pill:hover .xenh-masonry-newposts-chev {
        color: var(--xenh-m-np-fg-hover, #ffffff);
      }
      .xenh-masonry-newposts-faces {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        padding: 0 2px;
      }
      .xenh-masonry-newposts-faces:empty {
        display: none;
      }
      .xenh-masonry-newposts-face {
        width: 20px;
        height: 20px;
        border-radius: 9999px;
        overflow: hidden;
        flex-shrink: 0;
        background: rgba(128, 128, 128, 0.2);
      }
      .xenh-masonry-newposts-face:not(:first-child) {
        margin-inline-start: -5px;
      }
      .xenh-masonry-newposts-face:not(:last-child) {
        -webkit-mask-image: radial-gradient(circle at 25px 50%, transparent 12px, #000 12.5px);
        mask-image: radial-gradient(circle at 25px 50%, transparent 12px, #000 12.5px);
      }
      .xenh-masonry-newposts-face img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .xenh-masonry-newposts-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Stage & Native Hairline Columns */
      .xenh-masonry-stage-wrap {
        padding: 0 0 24px;
        box-sizing: border-box;
        width: 100%;
      }
      .xenh-masonry-stage {
        position: relative;
        width: 100%;
        min-height: 240px;
        overflow-anchor: none;
      }
      .xenh-masonry-stage.is-empty {
        min-height: 0;
      }
      .xenh-masonry-col-divider {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: var(--xenh-border, rgb(47, 51, 54));
        pointer-events: none;
        z-index: 2;
      }
      .xenh-masonry-card {
        position: absolute;
        top: 0;
        left: 0;
        box-sizing: border-box;
        padding: 12px var(--mc-pad);
        border: 0;
        border-bottom: 1px solid var(--xenh-border, rgb(47, 51, 54));
        border-radius: 0;
        background: transparent;
        overflow: hidden;
        contain: layout style;
        cursor: pointer;
        transition: background-color 0.14s ease;
        overflow-wrap: anywhere;
        box-shadow: none;
      }
      .xenh-masonry-card.is-wide:not(.is-thread) {
        padding-inline-start: calc(var(--mc-pad) + var(--mc-avatar) + 8px);
      }
      .xenh-masonry-card.is-wide .xenh-mc-header {
        position: relative;
        margin-bottom: 2px;
      }
      .xenh-masonry-card.is-wide .xenh-mc-header > .xenh-mc-avatar-link {
        position: absolute;
        inset-inline-end: calc(100% + 8px);
        top: 0;
      }
      .xenh-masonry-card:hover {
        background: var(--xenh-masonry-hover-bg, rgba(255, 255, 255, 0.03));
      }

      .xenh-mc-repost,
      .xenh-mc-pinned {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 5px;
        font-size: 12.5px;
        font-weight: 700;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-mc-soft-notice {
        margin-top: 8px;
        padding: 7px 10px;
        border-radius: 10px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: rgba(29, 155, 240, 0.06);
        color: var(--xenh-muted, rgb(113, 118, 123));
        font-size: 12px;
        line-height: 1.38;
      }
      /* L3 Thread / Conversation Aggregate Module */
      .xenh-mc-thread-list {
        display: flex;
        flex-direction: column;
      }
      .xenh-mc-thread-item {
        display: flex;
        align-items: stretch;
        gap: 8px;
      }
      .xenh-mc-thread-rail {
        flex: 0 0 var(--mc-avatar);
        width: var(--mc-avatar);
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .xenh-mc-thread-line {
        flex: 1 1 auto;
        width: 2px;
        min-height: 10px;
        margin: 4px 0;
        border-radius: 1px;
        background: var(--xenh-border, rgb(47, 51, 54));
      }
      .xenh-mc-thread-body {
        flex: 1 1 auto;
        min-width: 0;
        padding-bottom: 10px;
      }
      .xenh-mc-thread-item.is-last .xenh-mc-thread-body {
        padding-bottom: 2px;
      }
      .xenh-mc-thread-hdr {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
        margin-bottom: 2px;
      }
      .xenh-mc-thread-gap {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 2px 0 8px;
        color: rgb(29, 155, 240);
        font-size: 12.5px;
        font-weight: 500;
        text-decoration: none;
      }
      .xenh-mc-thread-gap:hover {
        text-decoration: underline;
      }
      .xenh-mc-thread-gap-dots {
        flex: 0 0 var(--mc-avatar);
        display: flex;
        justify-content: center;
        color: var(--xenh-muted, rgb(113, 118, 123));
        letter-spacing: 1px;
        font-size: 11px;
      }
      .xenh-mc-thread-more {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin-top: 8px;
        padding: 0;
        border: 0;
        background: transparent;
        color: rgb(29, 155, 240);
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        text-decoration: none;
      }
      .xenh-mc-thread-more:hover {
        text-decoration: underline;
      }
      .xenh-mc-header {
        display: flex;
        align-items: center;
        gap: 7px;
        margin-bottom: 4px;
        min-width: 0;
      }
      .xenh-mc-avatar-link {
        flex: 0 0 var(--mc-avatar, 24px);
        width: var(--mc-avatar, 24px);
        height: var(--mc-avatar, 24px);
        border-radius: 9999px;
        overflow: hidden;
        background: rgba(128, 128, 128, 0.2);
      }
      .xenh-mc-avatar {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .xenh-mc-author-inline {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
        flex: 1;
        line-height: 1.3;
      }
      .xenh-mc-author {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        line-height: 1.25;
      }
      .xenh-mc-name-row {
        display: flex;
        align-items: center;
        gap: 3px;
        min-width: 0;
      }
      .xenh-mc-name {
        font-size: 14px;
        font-weight: 700;
        color: var(--xenh-text, rgb(231, 233, 234));
        text-decoration: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        flex-shrink: 1;
        min-width: 0;
      }
      .xenh-mc-name:hover { text-decoration: underline; }
      .xenh-mc-sub {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12.5px;
        color: var(--xenh-muted, rgb(113, 118, 123));
        min-width: 0;
      }
      .xenh-mc-handle {
        font-size: 13.5px;
        color: var(--xenh-muted, rgb(113, 118, 123));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-decoration: none;
        flex-shrink: 3;
        min-width: 0;
      }
      .xenh-mc-dot {
        font-size: 13.5px;
        color: var(--xenh-muted, rgb(113, 118, 123));
        flex-shrink: 0;
      }
      .xenh-mc-time {
        font-size: 13.5px;
        flex-shrink: 0;
        color: var(--xenh-muted, rgb(113, 118, 123));
        text-decoration: none;
        white-space: nowrap;
      }
      .xenh-mc-time:hover { text-decoration: underline; }
      .xenh-mc-more-btn {
        flex: 0 0 auto;
        margin: -6px -4px -6px 2px;
        padding: 6px;
        border: 0;
        border-radius: 9999px;
        background: transparent;
        color: var(--xenh-muted, rgb(113, 118, 123));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: color 0.16s ease, background-color 0.16s ease;
      }
      .xenh-mc-more-btn:hover {
        color: rgb(29, 155, 240);
        background-color: rgba(29, 155, 240, 0.1);
      }
      .xenh-mc-replyto {
        font-size: 13px;
        color: var(--xenh-muted, rgb(113, 118, 123));
        margin-bottom: 3px;
        line-height: 1.3;
      }
      .xenh-mc-replyto a {
        color: rgb(29, 155, 240);
        text-decoration: none;
      }
      .xenh-mc-replyto a:hover { text-decoration: underline; }

      .xenh-mc-text-wrap {
        margin-top: 2px;
      }
      .xenh-mc-text-wrap.is-variant-lightbox {
        margin-top: 12px;
      }
      .xenh-mc-text-wrap.is-variant-lightbox .xenh-mlb-fulltext {
        margin-top: 0;
      }
      .xenh-mc-text-wrap.is-variant-reply {
        margin-top: 2px;
      }
      .xenh-mc-text-wrap.is-variant-reply .xenh-mlb-reply-text {
        margin-top: 0;
      }
      .xenh-mc-text-wrap.is-variant-quote {
        margin-top: 0;
      }
      .xenh-mc-trans-bar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 5px;
        margin-bottom: 3px;
        font-size: 13px;
        line-height: 18px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-mc-text-wrap.is-variant-quote .xenh-mc-trans-bar {
        font-size: 12px;
        line-height: 16px;
        margin-bottom: 2px;
      }
      .xenh-mc-trans-ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--xenh-muted, rgb(113, 118, 123));
        flex-shrink: 0;
      }
      .xenh-mc-trans-label {
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-mc-trans-btn {
        padding: 0;
        border: none;
        background: transparent;
        color: rgb(29, 155, 240);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
        line-height: inherit;
      }
      .xenh-mc-trans-btn:hover { text-decoration: underline; }
      .xenh-mc-trans-btn:disabled {
        opacity: 0.65;
        cursor: default;
        text-decoration: none;
      }
      .xenh-mc-text {
        font-size: 15px;
        line-height: 20px;
        word-break: break-word;
        white-space: pre-wrap;
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-mc-text.is-clamped {
        display: -webkit-box;
        -webkit-line-clamp: 4;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .xenh-mc-text[hidden],
      .xenh-mc-quote-text[hidden],
      .xenh-mlb-fulltext[hidden],
      .xenh-mlb-reply-text[hidden],
      .xenh-mc-trans-bar[hidden],
      .xenh-mc-expand-btn[hidden] {
        display: none !important;
      }
      .xenh-mc-text a,
      .xenh-mc-quote-text a {
        color: rgb(29, 155, 240);
        text-decoration: none;
      }
      .xenh-mc-text a:hover,
      .xenh-mc-quote-text a:hover { text-decoration: underline; }
      .xenh-mc-text img,
      .xenh-mlb-fulltext img,
      .xenh-mlb-reply-text img,
      .xenh-mc-quote-text img {
        width: 1.2em;
        height: 1.2em;
        vertical-align: -0.2em;
        display: inline-block;
        margin: 0 0.08em;
      }
      .xenh-mc-expand-btn {
        margin-top: 4px;
        padding: 0;
        border: none;
        background: transparent;
        color: rgb(29, 155, 240);
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
      }
      .xenh-mc-expand-btn:hover { text-decoration: underline; }

      /* Media Box (Native 16px rounded hairline frame, aspect-locked before decode) */
      .xenh-mc-media {
        box-sizing: border-box;
        position: relative;
        width: 100%;
        margin-top: 10px;
        border-radius: 16px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        box-sizing: border-box;
        background: rgba(128, 128, 128, 0.1);
        overflow: hidden;
      }
      .xenh-mc-media-grid {
        display: grid;
        gap: 2px;
        width: 100%;
        height: 100%;
      }
      .xenh-mc-media-grid.is-count-1 { grid-template-columns: 1fr; }
      .xenh-mc-media-grid.is-count-2 { grid-template-columns: 1fr 1fr; }
      .xenh-mc-media-grid.is-count-3 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
      .xenh-mc-media-grid.is-count-3 > :first-child { grid-row: span 2; }
      .xenh-mc-media-grid.is-count-4 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }

      .xenh-mc-video-preview {
        position: absolute;
        top: 8px;
        right: 8px;
        z-index: 5;
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 0;
        color: #fff;
        background: rgba(0,0,0,.65);
        cursor: pointer;
        opacity: 0;
      }
      .xenh-mc-media-cell:hover .xenh-mc-video-preview,
      .xenh-mc-video-preview:focus-visible { opacity: 1; }
      .xenh-mc-media-cell {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        cursor: pointer;
        background: rgba(0, 0, 0, 0.18);
      }
      .xenh-mc-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .xenh-mc-tall-fade {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 52px;
        background: linear-gradient(to top, rgba(0, 0, 0, 0.72), transparent);
        pointer-events: none;
      }
      .xenh-mc-badge {
        position: absolute;
        right: 8px;
        bottom: 8px;
        z-index: 3;
        padding: 2px 7px;
        border-radius: 6px;
        background: rgba(0, 0, 0, 0.72);
        color: #fff;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.02em;
        pointer-events: none;
      }
      .xenh-mc-badge.is-left { right: auto; left: 8px; }
      .xenh-mc-hls-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        background: rgba(0, 0, 0, 0.35);
        color: #fff;
        text-align: center;
        padding: 12px;
      }
      .xenh-mc-hls-play {
        width: 44px;
        height: 44px;
        border-radius: 9999px;
        background: rgba(29, 155, 240, 0.9);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .xenh-mc-hls-label {
        font-size: 11.5px;
        background: rgba(0, 0, 0, 0.7);
        padding: 3px 8px;
        border-radius: 9999px;
      }

      /* Inline Masonry Video — reuses unified .xenh-plikes-vplayer controls */
      .xenh-masonry-vplayer .xenh-plikes-video,
      .xenh-masonry-vplayer .xenh-plikes-vposter {
        object-fit: cover;
      }
      .xenh-masonry-vplayer.is-compact .xenh-plikes-vplay-badge {
        width: 46px;
        height: 46px;
      }
      .xenh-masonry-vplayer.is-compact .xenh-plikes-vplay-badge svg {
        width: 26px !important;
        height: 26px !important;
      }
      .xenh-masonry-vplayer.is-compact .xenh-plikes-vvol-pill {
        width: 26px;
        height: 92px;
        padding: 12px 0;
      }
      .xenh-mc-media-grid.is-count-2 .xenh-plikes-vplay-badge,
      .xenh-mc-media-grid.is-count-3 .xenh-plikes-vplay-badge,
      .xenh-mc-media-grid.is-count-4 .xenh-plikes-vplay-badge {
        width: 44px;
        height: 44px;
      }
      .xenh-mc-media-grid.is-count-2 .xenh-plikes-vplay-badge svg,
      .xenh-mc-media-grid.is-count-3 .xenh-plikes-vplay-badge svg,
      .xenh-mc-media-grid.is-count-4 .xenh-plikes-vplay-badge svg {
        width: 24px !important;
        height: 24px !important;
      }
      .xenh-mc-media-grid.is-count-2 .xenh-plikes-vsettings,
      .xenh-mc-media-grid.is-count-3 .xenh-plikes-vsettings,
      .xenh-mc-media-grid.is-count-4 .xenh-plikes-vsettings,
      .xenh-mc-media-grid.is-count-2 .xenh-plikes-vpip-btn,
      .xenh-mc-media-grid.is-count-3 .xenh-plikes-vpip-btn,
      .xenh-mc-media-grid.is-count-4 .xenh-plikes-vpip-btn {
        display: none;
      }
      .xenh-mc-media-grid.is-count-2 .xenh-plikes-vvol-pill,
      .xenh-mc-media-grid.is-count-3 .xenh-plikes-vvol-pill,
      .xenh-mc-media-grid.is-count-4 .xenh-plikes-vvol-pill {
        width: 26px;
        height: 82px;
        padding: 12px 0;
      }
      .xenh-mc-media-grid.is-count-2 .xenh-plikes-vbar,
      .xenh-mc-media-grid.is-count-3 .xenh-plikes-vbar,
      .xenh-mc-media-grid.is-count-4 .xenh-plikes-vbar {
        padding: 16px 6px 5px;
      }
      .xenh-mc-media-grid.is-count-2 .xenh-plikes-vbtn,
      .xenh-mc-media-grid.is-count-3 .xenh-plikes-vbtn,
      .xenh-mc-media-grid.is-count-4 .xenh-plikes-vbtn {
        width: 28px;
        height: 28px;
      }

      /* L4 Sensitive / Visibility Mask */
      .xenh-mc-sensitive {
        position: relative;
        margin-top: 10px;
        padding: 18px 14px;
        border-radius: 16px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        text-align: center;
        background: rgba(128, 128, 128, 0.08);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }

      /* L2 Quote & Link Card Summaries (Native 16px rounded hairline) */
      .xenh-mc-quote {
        margin-top: 10px;
        padding: 10px 12px;
        border-radius: 16px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        font-size: 15px;
        line-height: 20px;
        cursor: pointer;
        background: transparent;
        transition: background-color 0.14s ease;
      }
      .xenh-mc-quote:hover { background: var(--xenh-masonry-hover-bg, rgba(255, 255, 255, 0.03)); }
      .xenh-mc-quote-hdr {
        display: flex;
        align-items: center;
        gap: 5px;
        margin-bottom: 4px;
        min-width: 0;
      }
      .xenh-mc-quote-av {
        width: 16px;
        height: 16px;
        border-radius: 9999px;
        object-fit: cover;
        flex-shrink: 0;
        background: rgba(128, 128, 128, 0.2);
      }
      .xenh-mc-quote-name {
        font-weight: 700;
        color: var(--xenh-text, rgb(231, 233, 234));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .xenh-mc-quote-handle {
        color: var(--xenh-muted, rgb(113, 118, 123));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }
      .xenh-mc-quote-text {
        color: var(--xenh-text, rgb(231, 233, 234));
        opacity: 1;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .xenh-mc-quote-text.is-clamped {
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .xenh-mc-quote-media {
        margin-top: 8px;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: rgba(128, 128, 128, 0.08);
        position: relative;
      }
      .xenh-mc-quote-media-grid {
        display: grid;
        gap: 2px;
        width: 100%;
        height: 100%;
      }
      .xenh-mc-quote-media-grid.is-count-1 { grid-template-columns: 1fr; }
      .xenh-mc-quote-media-grid.is-count-2 { grid-template-columns: 1fr 1fr; }
      .xenh-mc-quote-media-grid.is-count-3 {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
      }
      .xenh-mc-quote-media-grid.is-count-3 .xenh-mc-quote-media-cell:first-child { grid-row: span 2; }
      .xenh-mc-quote-media-grid.is-count-4 {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
      }
      .xenh-mc-quote-media-cell {
        position: relative;
        overflow: hidden;
        min-width: 0;
        min-height: 0;
        background: rgba(128, 128, 128, 0.1);
      }
      .xenh-mc-quote-media-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .xenh-mc-quote-media.is-blurred .xenh-mc-quote-media-img {
        filter: blur(22px) brightness(0.75);
        transform: scale(1.08);
      }
      .xenh-mc-quote-video-badge {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }
      .xenh-mc-quote-video-badge > span {
        width: 38px;
        height: 38px;
        border-radius: 9999px;
        background: rgba(29, 155, 240, 0.9);
        border: 2px solid rgba(255, 255, 255, 0.95);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
      }
      .xenh-mc-quote-gif-tag {
        position: absolute;
        left: 8px;
        bottom: 8px;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(15, 20, 25, 0.78);
        color: #ffffff;
        font-size: 11px;
        font-weight: 700;
        line-height: 16px;
        pointer-events: none;
      }
      .xenh-mc-linkcard {
        display: block;
        margin-top: 10px;
        border-radius: 16px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        overflow: hidden;
        text-decoration: none;
        color: inherit;
        transition: background-color 0.14s ease;
      }
      .xenh-mc-linkcard:hover { background: var(--xenh-masonry-hover-bg, rgba(255, 255, 255, 0.03)); }
      .xenh-mc-linkcard-img {
        width: 100%;
        aspect-ratio: 1.91 / 1;
        object-fit: cover;
        display: block;
      }
      .xenh-mc-linkcard-body {
        padding: 9px 12px;
      }

      /* Poll Card (Native X rounded pill buttons & percentage result bars) */
      .xenh-mc-poll {
        margin-top: 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .xenh-mc-poll.is-compact {
        margin-top: 8px;
        gap: 5px;
      }
      .xenh-mc-poll-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .xenh-mc-poll-opt-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: 32px;
        padding: 5px 14px;
        border-radius: 9999px;
        border: 1px solid rgb(29, 155, 240);
        background: transparent;
        color: rgb(29, 155, 240);
        font-family: inherit;
        font-size: 14px;
        font-weight: 700;
        line-height: 19px;
        cursor: pointer;
        text-align: center;
        box-sizing: border-box;
        transition: background-color 0.14s ease, opacity 0.14s ease;
      }
      .xenh-mc-poll-opt-btn:hover:not(:disabled) {
        background: rgba(29, 155, 240, 0.1);
      }
      .xenh-mc-poll-opt-btn:disabled {
        opacity: 0.55;
        cursor: default;
      }
      .xenh-mc-poll-row {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 32px;
        padding: 5px 12px;
        border-radius: 6px;
        overflow: hidden;
        box-sizing: border-box;
        font-size: 14px;
        line-height: 19px;
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-mc-poll-bar {
        position: absolute;
        inset: 0 auto 0 0;
        min-width: 6px;
        border-radius: 6px;
        background: rgba(128, 128, 128, 0.24);
        pointer-events: none;
        transition: width 0.24s ease;
      }
      .xenh-masonry-root.is-light .xenh-mc-poll-bar {
        background: rgba(15, 20, 25, 0.12);
      }
      .xenh-mc-poll-row.is-winner .xenh-mc-poll-bar {
        background: rgba(29, 155, 240, 0.34);
      }
      .xenh-masonry-root.is-light .xenh-mc-poll-row.is-winner .xenh-mc-poll-bar {
        background: rgba(29, 155, 240, 0.24);
      }
      .xenh-mc-poll-label {
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        min-width: 0;
        word-break: break-word;
      }
      .xenh-mc-poll-row.is-winner .xenh-mc-poll-label,
      .xenh-mc-poll-row.is-winner .xenh-mc-poll-pct {
        font-weight: 700;
      }
      .xenh-mc-poll-check {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        color: rgb(29, 155, 240);
      }
      .xenh-mc-poll-pct {
        position: relative;
        z-index: 1;
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .xenh-mc-poll-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 2px;
        font-size: 13px;
        line-height: 18px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }

      /* Community Notes (Birdwatch) Card */
      .xenh-mc-cn {
        margin-top: 10px;
        border-radius: 14px;
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        background: rgba(255, 255, 255, 0.035);
        overflow: hidden;
        cursor: pointer;
        transition: background-color 0.14s ease;
      }
      .xenh-masonry-root.is-light .xenh-mc-cn {
        background: rgb(247, 249, 249);
      }
      .xenh-mc-cn:hover {
        background: rgba(255, 255, 255, 0.055);
      }
      .xenh-masonry-root.is-light .xenh-mc-cn:hover {
        background: rgb(239, 243, 244);
      }
      .xenh-mc-cn.is-in-quote {
        margin: 10px -12px -10px;
        border: 0;
        border-top: 1px solid var(--xenh-border, rgb(47, 51, 54));
        border-radius: 0;
      }
      .xenh-mc-cn-hdr {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 9px 12px 4px;
        font-size: 13.5px;
        font-weight: 700;
        line-height: 18px;
        color: var(--xenh-text, rgb(231, 233, 234));
      }
      .xenh-mc-cn-ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        color: rgb(29, 155, 240);
      }
      .xenh-mc-cn-trans {
        padding: 0 12px 4px;
        font-size: 12px;
        line-height: 16px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-mc-cn-body {
        padding: 2px 12px 9px;
        font-size: 13.5px;
        line-height: 19px;
        color: var(--xenh-text, rgb(231, 233, 234));
        white-space: pre-wrap;
        word-break: break-word;
      }
      .xenh-mc-cn-body a {
        color: rgb(29, 155, 240);
        text-decoration: none;
      }
      .xenh-mc-cn-body a:hover {
        text-decoration: underline;
      }
      .xenh-mc-cn-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        border-top: 1px solid var(--xenh-border, rgb(47, 51, 54));
        font-size: 12.5px;
        line-height: 17px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-mc-cn-cta {
        color: rgb(29, 155, 240);
        font-weight: 700;
        text-decoration: none;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .xenh-mc-cn-cta:hover {
        text-decoration: underline;
      }
      .xenh-mc-linkcard-domain {
        font-size: 12px;
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-mc-linkcard-title {
        font-size: 13.5px;
        font-weight: 500;
        color: var(--xenh-text, rgb(231, 233, 234));
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .xenh-masonry-card :is(.xenh-mc-name, .xenh-mc-author-inline, .xenh-mc-time, .xenh-mc-handle) {
        font-size: 15px;
        line-height: 20px;
      }
      .xenh-masonry-root.is-x-web .xenh-mc-name { font-weight: 600; }
      .xenh-mc-author-inline > svg { flex-shrink: 0; }
      .xenh-mc-repost span {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      .xenh-masonry-card .xenh-mc-actions {
        column-gap: 4px;
        margin-top: 12px;
      }
      .xenh-masonry-card .xenh-mc-act-slot { flex: 1 1 0; }
      .xenh-masonry-card .xenh-mc-act.has-count { max-width: 100%; }
      .xenh-masonry-card .xenh-mc-act-cnt {
        font-size: 13px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .xenh-masonry-card .xenh-mc-act-right { gap: 10px; }
      .xenh-masonry-card.is-narrow .xenh-mc-act-right { gap: 6px; }
      .xenh-masonry-card .xenh-mc-act.has-count svg {
        width: 18.75px;
        height: 18.75px;
      }
      .xenh-masonry-card.is-narrow .xenh-mc-act svg,
      .xenh-masonry-card.is-narrow .xenh-mc-more-btn svg {
        width: 16px !important;
        height: 16px !important;
      }
      .xenh-masonry-card.is-tiny .xenh-mc-act-cnt { display: none; }
      .xenh-masonry-card.is-tiny .xenh-mc-handle { display: none; }
      /* Native X Bottom Action Bar (zero top divider, circular hover halos) */
      .xenh-mc-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        column-gap: 6px;
        margin-top: 10px;
        min-height: 20px;
        width: 100%;
        max-width: 100%;
      }
      .xenh-mc-act-slot {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        flex: 1 1 auto;
        min-width: 0;
      }
      .xenh-masonry-card.is-narrow .xenh-mc-act-slot[data-xenh-tbtn="views"] {
        display: none;
      }
      .xenh-mc-act-right {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding-left: 4px;
        flex: 0 0 auto;
        margin-left: auto;
      }
      .xenh-mc-act-group {
        display: inline-flex;
        align-items: center;
        gap: 12px;
      }
      .xenh-mc-act {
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
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        cursor: pointer;
        outline: none;
        transition: color 0.16s ease, background-color 0.16s ease, opacity 0.16s ease;
      }
      .xenh-mc-act.is-icon-only {
        justify-content: center;
        padding: 6px;
        margin: -6px;
      }
      .xenh-mc-act-ico {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .xenh-mc-act.has-count .xenh-mc-act-ico {
        padding: 6px;
        margin: -6px;
        border-radius: 9999px;
        transition: background-color 0.16s ease;
      }
      .xenh-mc-act-cnt {
        padding-left: 2.5px;
        font-size: 12px;
        line-height: 16px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .xenh-mc-act-cnt:empty { display: none; }
      .xenh-mc-act svg { pointer-events: none; flex-shrink: 0; }
      .xenh-mc-act:hover { color: rgb(29, 155, 240); }
      .xenh-mc-act.is-icon-only:hover,
      .xenh-mc-act.has-count:hover .xenh-mc-act-ico {
        background-color: rgba(29, 155, 240, 0.1);
      }
      .xenh-mc-act.is-retweet:hover { color: rgb(0, 186, 124); }
      .xenh-mc-act.is-retweet.has-count:hover .xenh-mc-act-ico {
        background-color: rgba(0, 186, 124, 0.1);
      }
      .xenh-mc-act.is-retweeted { color: rgb(0, 186, 124); }
      .xenh-mc-act.is-like:hover { color: rgb(249, 24, 128); }
      .xenh-mc-act.is-like.has-count:hover .xenh-mc-act-ico {
        background-color: rgba(249, 24, 128, 0.1);
      }
      .xenh-mc-act.is-liked { color: rgb(249, 24, 128); }
      .xenh-mc-act.is-bookmarked { color: rgb(29, 155, 240); }
      .xenh-mc-act.is-done,
      .xenh-mc-act.xenh-downloaded { color: rgb(0, 186, 124); }
      .xenh-mc-act.is-done { background-color: rgba(0, 186, 124, 0.12); }
      .xenh-mc-act:disabled,
      .xenh-mc-act.xenh-busy {
        opacity: 0.45;
        pointer-events: none;
      }

      /* Native Floating Popover Menu (More / Repost / Share) */
      #xenh-masonry-popover {
        position: fixed;
        z-index: 999969;
        min-width: 192px;
        max-width: 300px;
        max-height: calc(100vh - 16px);
        border-radius: 12px;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        background: var(--xenh-pop-bg, #000);
        border: 1px solid var(--xenh-border, rgb(47, 51, 54));
        box-shadow: rgba(255, 255, 255, 0.18) 0 0 15px, rgba(255, 255, 255, 0.12) 0 0 3px 1px;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        box-sizing: border-box;
      }
      #xenh-masonry-popover.is-light {
        box-shadow: rgba(101, 119, 134, 0.2) 0 0 15px, rgba(101, 119, 134, 0.15) 0 0 3px 1px;
      }
      #xenh-masonry-popover.is-xweb {
        min-width: 200px;
        padding: 4px;
        border-radius: 16px;
        background: var(--xenh-pop-bg, rgb(20, 20, 20));
        border: 1px solid rgba(255, 255, 255, 0.15);
        box-shadow: rgba(0, 0, 0, 0.2) 0 8px 24px 0;
      }
      #xenh-masonry-popover.is-xweb.is-light {
        border: 1px solid rgba(0, 0, 0, 0.12);
        box-shadow: rgba(15, 20, 25, 0.14) 0 8px 24px 0;
      }
      .xenh-mc-pop-item {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 12px 16px;
        border: 0;
        background: transparent;
        color: var(--xenh-text, rgb(231, 233, 234));
        font-size: 15px;
        font-weight: 700;
        line-height: 20px;
        text-align: left;
        cursor: pointer;
        box-sizing: border-box;
        transition: background-color 0.1s ease-out;
      }
      .xenh-mc-pop-item > span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .xenh-mc-pop-item:hover {
        background: var(--xenh-hover, rgba(231, 233, 234, 0.08));
      }
      #xenh-masonry-popover.is-xweb .xenh-mc-pop-item {
        padding: 10px 12px;
        border-radius: 12px;
        font-weight: 500;
      }
      #xenh-masonry-popover.is-xweb .xenh-mc-pop-item:hover,
      #xenh-masonry-popover.is-xweb .xenh-mc-pop-item:focus-visible {
        background: rgba(255, 255, 255, 0.08);
        outline: none;
      }
      #xenh-masonry-popover.is-xweb.is-light .xenh-mc-pop-item:hover,
      #xenh-masonry-popover.is-xweb.is-light .xenh-mc-pop-item:focus-visible {
        background: rgba(15, 20, 25, 0.06);
      }
      @supports (corner-shape: superellipse(2)) {
        #xenh-masonry-popover.is-xweb {
          border-radius: 28.8px;
          corner-shape: superellipse(2);
        }
        #xenh-masonry-popover.is-xweb .xenh-mc-pop-item {
          border-radius: 24px;
          corner-shape: superellipse(2);
        }
      }
      .xenh-mc-pop-item.is-active {
        color: rgb(0, 186, 124);
      }
      .xenh-mc-pop-item.is-danger {
        color: rgb(244, 33, 46);
      }

      /* Masonry Footer */
      .xenh-masonry-footer:has(.xenh-mc-skeleton) { padding-inline: 0; }
      .xenh-masonry-footer:has(.xenh-mc-skeleton.is-transition) {
        padding-top: 0;
      }
      .xenh-mc-skeleton {
        width: 100%;
        min-width: 0;
        align-self: stretch;
        box-sizing: border-box;
        display: grid;
        grid-template-columns: repeat(var(--mc-cols), minmax(0, 1fr));
        opacity: .42;
      }
      .xenh-mc-skeleton > div {
        padding: 12px var(--mc-pad);
        border-bottom: 1px solid var(--xenh-border);
        display: grid;
        grid-template-columns: var(--mc-avatar) 1fr;
        gap: 8px;
        align-items: center;
        min-width: 0;
        box-sizing: border-box;
      }
      .xenh-mc-skeleton > div + div { border-inline-start: 1px solid var(--xenh-border); }
      .xenh-mc-skeleton > div::before, .xenh-mc-skeleton > div::after, .xenh-mc-skeleton i {
        content: "";
        background: var(--xenh-border);
        border-radius: 999px;
        height: 12px;
      }
      .xenh-mc-skeleton > div::before { width: var(--mc-avatar); height: var(--mc-avatar); }
      .xenh-mc-skeleton i { width: 58%; }
      .xenh-mc-skeleton > div::after { grid-column: 1 / -1; margin-bottom: 24px; }
      .xenh-mc-skeleton.is-wide > div::before { grid-row: span 2; }
      .xenh-mc-skeleton.is-wide > div::after { grid-column: 2; margin-bottom: 0; }
      .xenh-mc-skeleton.is-transition {
        opacity: .6;
      }
      .xenh-mc-skeleton.is-transition > div {
        align-items: start;
        align-content: start;
        border-inline-start: 1px solid var(--xenh-border);
      }
      .xenh-mc-skeleton.is-transition > div[data-col="0"] {
        border-inline-start: 0;
      }
      .xenh-mc-skeleton.is-transition > div::before {
        grid-row: auto;
      }
      .xenh-mc-skeleton.is-transition i {
        align-self: center;
      }
      .xenh-mc-skeleton.is-transition > div::after {
        grid-column: 1 / -1;
        height: var(--mc-skel-media-h, 180px);
        border-radius: 12px;
        margin-top: 6px;
        margin-bottom: 8px;
      }
      .xenh-masonry-footer {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
        padding: 20px 16px 36px;
        color: var(--xenh-muted, rgb(113, 118, 123));
        font-size: 13.5px;
      }

      /* Native X Photo / Media Viewer Lightbox (1:1 replica of x.com/.../photo/1) */
      #xenh-masonry-lightbox,
      .xenh-backdrop-lightbox.xenh-masonry-lightbox {
        position: fixed;
        inset: 0;
        z-index: 999966;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        flex-direction: row;
        align-items: stretch;
        justify-content: flex-start;
        padding: 0;
        margin: 0;
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        overflow: hidden;
        color: #ffffff;
        font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 15px;
        line-height: 20px;
      }
      #xenh-masonry-lightbox.is-x-web,
      .xenh-masonry-lightbox.is-x-web {
        font-family: XEmojiOverrides, TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      #xenh-masonry-lightbox.is-x-web .xenh-mc-name,
      .xenh-masonry-lightbox.is-x-web .xenh-mlb-author-name {
        font-weight: 600;
      }
      .xenh-mlb-stage {
        position: relative;
        flex: 1 1 0%;
        min-width: 0;
        height: 100%;
        background: transparent;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .xenh-mlb-carousel {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        width: 100%;
        overflow: hidden;
        touch-action: none;
      }
      .xenh-mlb-track {
        display: flex;
        width: 100%;
        height: 100%;
        min-width: 0;
        will-change: transform;
      }
      .xenh-mlb-track.is-animated {
        transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .xenh-mlb-slide {
        flex: 0 0 100%;
        width: 100%;
        height: 100%;
        min-width: 0;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        container-type: size;
        outline: none;
      }
      .xenh-mlb-aspect {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        max-width: 100%;
        max-height: 100%;
      }
      .xenh-mlb-aspect.has-ratio {
        aspect-ratio: var(--mlb-ar);
        width: min(100cqw, calc(100cqh * var(--mlb-ar)));
        height: auto;
      }
      .xenh-mlb-photo-box {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        transform-origin: 0 0;
        transition: transform 300ms ease-out;
      }
      .xenh-mlb-aspect.has-ratio .xenh-mlb-photo-box {
        position: absolute;
        inset: 0;
      }
      .xenh-mlb-photo-box[data-interacting="1"] {
        transition: none;
      }
      .xenh-mlb-img {
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        object-fit: contain;
        display: block;
        user-select: none;
        -webkit-user-drag: none;
        cursor: zoom-in;
        touch-action: none;
      }
      .xenh-mlb-aspect.has-ratio .xenh-mlb-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      .xenh-mlb-photo-box[data-zoom="zoomed"] .xenh-mlb-img {
        cursor: zoom-out;
      }
      .xenh-mlb-photo-box[data-zoom="panning"] .xenh-mlb-img {
        cursor: grabbing;
      }
      .xenh-mlb-vplayer {
        position: relative;
        width: 100%;
        height: 100%;
        max-width: 100%;
        max-height: 100%;
      }
      .xenh-mlb-ctrl-wrap {
        position: absolute;
        top: 0;
        padding: 12px;
        z-index: 15;
        pointer-events: none;
      }
      .xenh-mlb-ctrl-wrap.is-left { left: 0; }
      .xenh-mlb-ctrl-wrap.is-right { right: 0; }
      .xenh-mlb-circle-btn {
        pointer-events: auto;
        width: 36px;
        height: 36px;
        padding: 0;
        margin: 0;
        border-radius: 9999px;
        border: 1px solid transparent;
        appearance: none;
        -webkit-appearance: none;
        background: rgba(0, 0, 0, 0.75);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        outline: none;
        transition: background-color 200ms ease, box-shadow 200ms ease;
      }
      .xenh-mlb-circle-btn:hover {
        background: rgba(26, 26, 26, 0.75);
      }
      .xenh-mlb-circle-btn:active {
        background: rgba(51, 51, 51, 0.75);
      }
      .xenh-mlb-circle-btn:focus-visible {
        box-shadow: 0 0 0 2px rgb(128, 128, 128);
      }
      .xenh-mlb-nav {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        z-index: 15;
      }
      .xenh-mlb-nav.is-prev { left: 12px; }
      .xenh-mlb-nav.is-next { right: 12px; }
      .xenh-mlb-nav.is-hidden {
        visibility: hidden;
        pointer-events: none;
      }

      /* Left Stage Bottom Engagement Bar (48px, centered max-w 600px, seamless over 90% black backdrop) */
      .xenh-mlb-bottom {
        flex: 0 0 48px;
        height: 48px;
        width: 100%;
        background: transparent;
        z-index: 12;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .xenh-mlb-bottom-inner {
        width: 100%;
        max-width: 600px;
        height: 48px;
        padding: 0 28px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
      }
      .xenh-mlb-bottom .xenh-mc-actions {
        margin-top: 0;
        height: 48px;
        column-gap: 4px;
        align-items: center;
        --xenh-muted: rgb(153, 153, 153);
      }
      .xenh-mlb-bottom .xenh-mc-act-slot {
        flex: 1 1 0;
        min-width: 0;
      }
      .xenh-mlb-bottom .xenh-mc-act {
        font-size: 13px;
      }
      .xenh-mlb-bottom .xenh-mc-act svg {
        width: 20px !important;
        height: 20px !important;
      }
      .xenh-mlb-bottom .xenh-mc-act-cnt {
        font-size: 13px;
        line-height: 16px;
        padding-left: 4px;
      }
      .xenh-mlb-bottom .xenh-mc-act.is-icon-only,
      .xenh-mlb-bottom .xenh-mc-act.has-count .xenh-mc-act-ico {
        padding: 8px;
        margin: -8px;
      }
      .xenh-mlb-bottom .xenh-mc-act-right {
        gap: 16px;
        padding-left: 0;
      }

      /* Right Sidebar (350px, native theme surface + 1px left border) */
      .xenh-mlb-side {
        flex: 0 0 350px;
        width: 350px;
        height: 100%;
        display: flex;
        flex-direction: column;
        border-left: 1px solid var(--xenh-mlb-border, rgba(255, 255, 255, 0.15));
        background: var(--xenh-mlb-bg, #000000);
        color: var(--xenh-text, #ffffff);
        overflow-y: auto;
        overflow-x: hidden;
        box-sizing: border-box;
      }
      #xenh-masonry-lightbox.is-side-hidden .xenh-mlb-side,
      .xenh-masonry-lightbox.is-side-hidden .xenh-mlb-side {
        display: none;
      }
      .xenh-mlb-post {
        padding: 12px 16px;
        border-bottom: 1px solid var(--xenh-mlb-divider, rgba(255, 255, 255, 0.15));
        display: flex;
        flex-direction: column;
      }
      .xenh-mlb-author-row {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        min-width: 0;
      }
      .xenh-mlb-avatar-link {
        flex: 0 0 40px;
        width: 40px;
        height: 40px;
        border-radius: 9999px;
        overflow: hidden;
        background: rgba(128, 128, 128, 0.2);
        display: block;
      }
      .xenh-mlb-avatar-link img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .xenh-mlb-author-stack {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .xenh-mlb-name-line {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
        line-height: 20px;
      }
      .xenh-mlb-name {
        color: var(--xenh-text, #ffffff);
        font-size: 15px;
        font-weight: 700;
        line-height: 20px;
        text-decoration: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .xenh-mlb-name:hover { text-decoration: underline; }
      .xenh-mlb-handle {
        color: var(--xenh-muted, rgb(153, 153, 153));
        font-size: 15px;
        font-weight: 400;
        line-height: 20px;
        text-decoration: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        width: fit-content;
        max-width: 100%;
      }
      .xenh-mlb-more-btn {
        flex: 0 0 32px;
        width: 32px;
        height: 32px;
        margin: 0 -8px 0 0;
        align-self: flex-start;
        padding: 0;
        border: 0;
        border-radius: 9999px;
        background: transparent;
        color: var(--xenh-muted, rgb(113, 118, 123));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 160ms ease, color 160ms ease;
      }
      .xenh-mlb-more-btn:hover {
        background: rgba(29, 155, 240, 0.1);
        color: rgb(29, 155, 240);
      }
      .xenh-mlb-fulltext {
        margin-top: 12px;
        font-size: 17px;
        font-weight: 400;
        line-height: 24px;
        color: var(--xenh-text, #ffffff);
        white-space: pre-wrap;
        word-break: break-word;
      }
      .xenh-mlb-fulltext a {
        color: rgb(29, 155, 240);
        text-decoration: none;
      }
      .xenh-mlb-fulltext a:hover { text-decoration: underline; }
      .xenh-mlb-meta {
        margin-top: 12px;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px;
        font-size: 15px;
        line-height: 20px;
        color: var(--xenh-muted, rgb(153, 153, 153));
      }
      .xenh-mlb-meta-link {
        color: inherit;
        text-decoration: none;
      }
      .xenh-mlb-meta-link:hover { text-decoration: underline; }
      .xenh-mlb-views-link {
        display: inline-flex;
        align-items: baseline;
        gap: 3px;
        color: inherit;
        text-decoration: none;
      }
      .xenh-mlb-views-num {
        color: var(--xenh-text, #ffffff);
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .xenh-mlb-side-actions {
        margin-top: 12px;
        padding: 4px 0 2px;
      }
      .xenh-mlb-side-actions .xenh-mc-actions {
        margin-top: 0;
        min-height: 24px;
        column-gap: 4px;
      }
      .xenh-mlb-side-actions .xenh-mc-act-slot {
        flex: 1 1 0;
        min-width: 0;
      }
      .xenh-mlb-side-actions .xenh-mc-act {
        max-width: 100%;
      }
      .xenh-mlb-side-actions .xenh-mc-act svg {
        width: 20px !important;
        height: 20px !important;
      }
      .xenh-mlb-side-actions .xenh-mc-act-cnt {
        font-size: 13px;
        line-height: 16px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .xenh-mlb-side-actions .xenh-mc-act-right {
        gap: 10px;
      }
      .xenh-mlb-sort-row {
        margin-top: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: 20px;
      }
      .xenh-mlb-sort-btn,
      .xenh-mlb-quotes-link {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        color: var(--xenh-muted, rgb(153, 153, 153));
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        line-height: 16px;
        text-decoration: none;
        cursor: pointer;
      }
      .xenh-mlb-sort-btn:hover,
      .xenh-mlb-quotes-link:hover {
        text-decoration: underline;
      }
      .xenh-mlb-quotes-link {
        margin-left: auto;
      }
      .xenh-mlb-composer {
        padding: 12px 16px;
        border-bottom: 1px solid var(--xenh-mlb-divider, rgba(255, 255, 255, 0.2));
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .xenh-mlb-reply-target {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-left: 48px;
        font-size: 13px;
        line-height: 16px;
        color: var(--xenh-muted, rgb(153, 153, 153));
      }
      .xenh-mlb-reply-target-cancel {
        border: 0;
        background: transparent;
        color: var(--xenh-muted, rgb(153, 153, 153));
        cursor: pointer;
        padding: 2px 4px;
        border-radius: 9999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .xenh-mlb-reply-target-cancel:hover {
        color: var(--xenh-text, #ffffff);
        background: var(--xenh-hover, rgba(255, 255, 255, 0.08));
      }
      .xenh-mlb-composer-row {
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }
      .xenh-mlb-reply-av {
        flex: 0 0 40px;
        width: 40px;
        height: 40px;
        border-radius: 9999px;
        overflow: hidden;
        background: rgba(128, 128, 128, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--xenh-muted, rgb(153, 153, 153));
      }
      .xenh-mlb-reply-av img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .xenh-mlb-composer-input {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 36px;
        max-height: 160px;
        padding: 8px 0;
        margin: 0;
        border: 0;
        outline: none;
        resize: none;
        background: transparent;
        color: var(--xenh-text, #ffffff);
        font-family: inherit;
        font-size: 16px;
        line-height: 20px;
        box-sizing: border-box;
      }
      .xenh-mlb-composer-input::placeholder {
        color: var(--xenh-muted, rgb(113, 118, 123));
      }
      .xenh-mlb-reply-pill {
        flex: 0 0 auto;
        height: 34px;
        padding: 0 16px;
        margin-top: 3px;
        border: 0;
        border-radius: 9999px;
        background: var(--xenh-text, #ffffff);
        color: var(--xenh-mlb-bg, #000000);
        opacity: 0.45;
        font-family: inherit;
        font-size: 14px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: default;
        transition: opacity 140ms ease;
      }
      .xenh-mlb-reply-pill.is-ready {
        opacity: 1;
        cursor: pointer;
      }
      .xenh-mlb-reply-pill.is-ready:hover {
        opacity: 0.88;
      }
      .xenh-mlb-reply-pill:disabled {
        cursor: default;
      }

      /* Live Replies Section inside Right Sidebar */
      .xenh-mlb-replies {
        display: flex;
        flex-direction: column;
      }
      .xenh-mlb-reply-thread {
        display: flex;
        flex-direction: column;
        border-bottom: 1px solid var(--xenh-mlb-divider, rgba(255, 255, 255, 0.2));
      }
      .xenh-mlb-reply {
        display: flex;
        align-items: stretch;
        gap: 8px;
        padding: 12px 16px;
        cursor: pointer;
        transition: background-color 140ms ease;
      }
      .xenh-mlb-reply.has-next {
        padding-bottom: 4px;
      }
      .xenh-mlb-reply:hover {
        background: var(--xenh-hover, rgba(255, 255, 255, 0.03));
      }
      .xenh-mlb-reply-gutter {
        flex: 0 0 40px;
        width: 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .xenh-mlb-reply-gutter .xenh-mlb-avatar-link {
        flex: 0 0 40px;
        width: 40px;
        height: 40px;
      }
      .xenh-mlb-thread-line {
        width: 2px;
        flex: 1 1 auto;
        min-height: 12px;
        margin-top: 4px;
        margin-bottom: -8px;
        border-radius: 1px;
        background: var(--xenh-mlb-thread-line, rgb(51, 54, 57));
      }
      .xenh-mlb-reply-main {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .xenh-mlb-reply-hdr {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
        line-height: 20px;
        font-size: 15px;
      }
      .xenh-mlb-reply-hdr :is(.xenh-mc-name, .xenh-mc-author-inline, .xenh-mc-time, .xenh-mc-handle) {
        font-size: 15px;
        line-height: 20px;
      }
      .xenh-mlb-reply-hdr .xenh-mc-author-inline {
        flex: 1 1 auto;
        min-width: 0;
      }
      .xenh-mlb-reply-hdr .xenh-mlb-more-btn {
        flex: 0 0 28px;
        width: 28px;
        height: 28px;
        margin: -4px -6px -4px 2px;
      }
      .xenh-mlb-reply-text {
        margin-top: 2px;
        font-size: 15px;
        line-height: 20px;
        color: var(--xenh-text, #ffffff);
        white-space: pre-wrap;
        word-break: break-word;
      }
      .xenh-mlb-reply-text a {
        color: rgb(29, 155, 240);
        text-decoration: none;
      }
      .xenh-mlb-reply-text a:hover {
        text-decoration: underline;
      }
      .xenh-mlb-reply-media {
        margin-top: 8px;
        display: grid;
        gap: 2px;
        border-radius: 14px;
        overflow: hidden;
        border: 1px solid var(--xenh-mlb-border, rgba(255, 255, 255, 0.15));
      }
      .xenh-mlb-reply-media.is-multi {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .xenh-mlb-reply-media-btn {
        position: relative;
        padding: 0;
        margin: 0;
        border: 0;
        background: rgba(128, 128, 128, 0.12);
        cursor: pointer;
        display: block;
        width: 100%;
        overflow: hidden;
      }
      .xenh-mlb-reply-media-btn img {
        display: block;
        width: 100%;
        max-height: 220px;
        object-fit: cover;
      }
      .xenh-mlb-reply-media.is-multi .xenh-mlb-reply-media-btn img {
        height: 112px;
      }
      .xenh-mlb-reply-actions {
        margin-top: 8px;
      }
      .xenh-mlb-reply-actions .xenh-mc-actions {
        margin-top: 0;
        min-height: 20px;
        column-gap: 4px;
      }
      .xenh-mlb-reply-actions .xenh-mc-act-slot {
        flex: 1 1 0;
        min-width: 0;
      }
      .xenh-mlb-reply-actions .xenh-mc-act svg {
        width: 18px !important;
        height: 18px !important;
      }
      .xenh-mlb-reply-actions .xenh-mc-act-cnt {
        font-size: 12.5px;
      }
      .xenh-mlb-sub-more {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 8px 16px 10px;
        border: 0;
        background: transparent;
        color: rgb(29, 155, 240);
        font-family: inherit;
        font-size: 14px;
        font-weight: 400;
        text-align: left;
        cursor: pointer;
        transition: background-color 140ms ease;
      }
      .xenh-mlb-sub-more:hover {
        background: var(--xenh-hover, rgba(255, 255, 255, 0.03));
      }
      .xenh-mlb-sub-more:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .xenh-mlb-sub-dots {
        flex: 0 0 40px;
        width: 40px;
        height: 18px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
      }
      .xenh-mlb-sub-dots::before,
      .xenh-mlb-sub-dots::after {
        content: "";
        width: 2px;
        height: 5px;
        border-radius: 1px;
        background: var(--xenh-mlb-thread-line, rgb(51, 54, 57));
      }
      .xenh-mlb-reply-skel {
        display: flex;
        gap: 10px;
        padding: 14px 16px;
        border-bottom: 1px solid var(--xenh-mlb-divider, rgba(255, 255, 255, 0.15));
      }
      .xenh-mlb-reply-skel-av {
        flex: 0 0 40px;
        width: 40px;
        height: 40px;
        border-radius: 9999px;
        background: var(--xenh-mlb-skel, rgba(255, 255, 255, 0.12));
        opacity: 0.9;
      }
      .xenh-mlb-reply-skel-lines {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding-top: 2px;
      }
      .xenh-mlb-reply-skel-lines span {
        display: block;
        height: 12px;
        border-radius: 999px;
        background: var(--xenh-mlb-skel, rgba(255, 255, 255, 0.12));
        opacity: 0.85;
      }
      .xenh-mlb-replies-err {
        padding: 14px 16px;
        border-bottom: 1px solid var(--xenh-mlb-divider, rgba(255, 255, 255, 0.15));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 13.5px;
        color: var(--xenh-muted, rgb(153, 153, 153));
      }
      .xenh-mlb-replies-retry {
        border: 1px solid var(--xenh-mlb-border, rgba(255, 255, 255, 0.2));
        background: transparent;
        color: var(--xenh-text, #ffffff);
        border-radius: 9999px;
        padding: 4px 12px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }
      .xenh-mlb-replies-retry:hover {
        background: var(--xenh-hover, rgba(255, 255, 255, 0.08));
      }
      .xenh-mlb-load-more {
        width: 100%;
        padding: 14px 16px;
        border: 0;
        border-bottom: 1px solid var(--xenh-mlb-divider, rgba(255, 255, 255, 0.15));
        background: transparent;
        color: rgb(29, 155, 240);
        font-family: inherit;
        font-size: 14px;
        font-weight: 500;
        text-align: center;
        cursor: pointer;
        transition: background-color 140ms ease;
      }
      .xenh-mlb-load-more:hover {
        background: var(--xenh-hover, rgba(255, 255, 255, 0.03));
      }
      .xenh-mlb-load-more:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .xenh-mlb-reply-preview-overlay {
        position: absolute;
        inset: 0;
        z-index: 16;
        background: rgba(0, 0, 0, 0.94);
        display: flex;
        align-items: center;
        justify-content: center;
        container-type: size;
      }
      .xenh-mlb-back-post-btn {
        position: absolute;
        top: 12px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 18;
        height: 34px;
        padding: 0 14px;
        border-radius: 9999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(0, 0, 0, 0.78);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        color: #ffffff;
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        transition: background-color 160ms ease;
      }
      .xenh-mlb-back-post-btn:hover {
        background: rgba(32, 32, 32, 0.88);
      }

      @media (max-width: 1024px) {
        .xenh-mlb-side {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: min(350px, 88vw);
          z-index: 20;
          box-shadow: -8px 0 32px rgba(0, 0, 0, 0.55);
        }
        .xenh-mlb-bottom-inner {
          padding: 0 16px;
        }
      }
    `;
  }

function createMasonrySubsystem(host) {
  if (!host || typeof host !== 'object') {
    throw new TypeError('[X-Enhancer Masonry Lib] Missing host bridge');
  }
  const {
    IS_FIREFOX,
    exportToPage,
    getPageObjectKeys,
    isPageArray,
    clonePageDataToSandbox,
    MASONRY_CARD_WIDTH_DEFAULT,
    MASONRY_MIN_FIXED_COL_W,
    clampMasonryCardWidth,
    computeMasonryAutoColumns,
    planMasonryColumns,
    revealedTweets,
    isNativeDisplaySensitiveMediaEnabled,
    canAutoShowSensitiveMedia,
    revealKey,
    revealTweet,
    canShowTweet,
    viewerActions,
    findLiveRelayEnvForAction,
    executeXwebRelayMutation,
    isIdempotentViewerError,
    syncRelayViewerStore,
    sendViewerIntent,
    createViewerQueue,
    MASONRY_TIMELINE_GQL_RE,
    findClassicReduxStore,
    relayTimelineFor,
    findClassicTimelineController,
    resetCachedRelayEnv,
    resetXwebQueryClientCache,
    saveConfig,
    state,
    onConfigChanged,
    getActiveLocale,
    t,
    isClassicXFrontend,
    isNewXWebFrontend,
    captureRelayPvVarsFromObject,
    extractMissingRelayVarsFrom422,
    getRelayPvVars,
    extractTimelineFromGraphqlData,
    releaseExploreOverlay,
    extractTargetUserIdFromRequest,
    getRelayEnvironment,
    getLoggedInUserId,
    RESERVED_X_ROOTS,
    getLoggedInHandle,
    isWriteAccountStillActive,
    xApi,
    hasGraphqlErrors,
    getAccountCooldownUntil,
    setAccountCooldown,
    resetAccountCooldownStrikes,
    executeBlockUser,
    executeUnblockUser,
    createSvgIcon,
    ICONS,
    NEW_X_TWEET_ICONS,
    CLASSIC_X_TWEET_ICONS,
    X_CHAT_BUBBLE_ICON,
    X_ENVELOPE_ICON,
    getThemePalette,
    ensureMasonryStyles,
    prefersReducedMotion,
    dismissOverlayWithMotion,
    showToast,
    hideHoverTooltip,
    isSafeHttpUrl,
    copyText,
    getReactFiber,
    walkFiber,
    findRelayEnvOnFiber,
    applyDownloadButtonIdleState,
    hideDownloadCapsule,
    attachDownloadButtonStitchTriggers,
    runMediaDownload,
    isUserBlockedNow,
    callFollowApi,
    MASONRY_OVERLAY_ROUTE_RE,
    hasNativeOverlayDialog,
    resolveMasonryEffectiveLocation,
    parseProfileRoute,
    DEFAULT_XWEB_ENGAGEMENT_OPS,
    DEFAULT_CLASSIC_404_FALLBACK_OPS,
    scanXWebScriptsForQueryIds,
    isNonTransparentBg,
    navigateProfileMediaSpa,
    DEFAULT_XWEB_TWEET_DETAIL_GQL_ID,
    DEFAULT_XWEB_CREATE_TWEET_GQL_ID,
    DEFAULT_LIKES_GQL_IDS,
    videoVolumeSync,
    isZeroVideoVolume,
    isGifVideoElement,
    applySyncedVolumeToLikesVideo,
    refreshVideoVolumeFromNativeStorage,
    ensureVideoVolumeSyncInstalled,
    getInlineLikesPlayerState,
    getActiveFullscreenElement,
    isVideoProtectedFromRelease,
    computeInlineLikesVideoViewportScore,
    unloadInlineLikesVideosIn,
    isInlineLikesViewRequested,
    disconnectInlineLikesObserver,
    disconnectInlineLikesVideoObserver,
    closeInlineLikesImageLightbox,
    scanWebpackForLikesQueryIds,
    resolveLikesQueryId,
    buildLikesTimelineFeaturesJson,
    buildLikesTimelineFieldTogglesJson,
    formatCompactNumber,
    formatTweetRelativeTime,
    unwrapTweetResultObj,
    unwrapUserResultObj,
    readCardBindingMap,
    parseSingleTweetModel,
    fetchProfileLikesPage,
    appendTextWithTwemoji,
    appendRichTweetText,
    createInlineLikesVideoPlayer,
    closeInlineLikesShareMenu,
    findProfileTimelineSection,
    renderInlineLikesFeed,
    openConfirmDialog,
    syncCompactProfileHeader,
    isExploreForYouRoute,
    getPrimaryColumn,
    scheduleScan,
  } = host;

  // =========================================================================
  // 6B. Masonry Feed Subsystem (Strict Core / Adapter / View Architecture)
  // =========================================================================

  // ---- Core Layer (Pure JS: ZERO window / DOM / React / GraphQL deps) -----
  function createFeedStore() {
    let cursor = null;
    let revision = 0;
    const reconcile = v => {
      const current = viewerById.get(v.id);
      if (!current) return;
      let changed = false;
      const advance = Boolean(v.advanceRevision);
      for (const field of Object.keys(viewerActions)) {
        const action = current.actions[field];
        const hasBool = typeof v[field] === 'boolean';
        if (action?.busy) continue;
        if (advance) {
          if (!hasBool) continue;
          const nextRev = ++revision;
          current.actions[field] = {
            version: (action?.version || 0) + 1,
            busy: false,
            revision: nextRev,
          };
        } else {
          const incoming = v.revision ?? revision;
          if (action && incoming < action.revision) continue;
          if (action && hasBool) action.revision = incoming;
        }
        const count = viewerActions[field][0];
        for (const prop of [field, count]) {
          if (typeof v[prop] !== (prop === field ? 'boolean' : 'number') || current[prop] === v[prop]) continue;
          current[prop] = v[prop];
          changed = true;
        }
      }
      if (changed) emit({ type: 'viewer', tweetId: v.id, viewer: current });
    };
    let feedKey = '';
    let accountUid = '';
    let version = 0;
    let rawEntries = [];
    const rawEntryByKey = new Map();
    let entries = [];
    let mediaEntries = [];
    const entryByKey = new Map();
    const entryOrderByKey = new Map();
    const mediaOrderByKey = new Map();
    const tweetsById = new Map();
    const viewerById = new Map();
    const confirmedPollsByKey = new Map(); // `${accountUid}|${tweetId}` -> { cardUri, selectedChoiceIndex, isFinal, counts }
    const listeners = new Set();

    const applyPollConfirmationRecord = (pollObj, rec) => {
      if (!pollObj || !rec || !Array.isArray(pollObj.choices)) return false;
      if (rec.cardUri && pollObj.cardUri && String(pollObj.cardUri) !== String(rec.cardUri)) return false;
      let changed = false;
      if (rec.counts instanceof Map) {
        for (let i = 0; i < pollObj.choices.length; i++) {
          const ch = pollObj.choices[i];
          if (!rec.counts.has(ch.index)) continue;
          const nextC = rec.counts.get(ch.index);
          if (typeof nextC === 'number' && Number.isFinite(nextC) && nextC > (Number(ch.count) || 0)) {
            ch.count = nextC;
            changed = true;
          }
        }
      }
      if (rec.selectedChoiceIndex > 0 && !(pollObj.selectedChoiceIndex > 0)) {
        pollObj.selectedChoiceIndex = rec.selectedChoiceIndex;
        changed = true;
      }
      if (rec.isFinal && !pollObj.isFinal) {
        pollObj.isFinal = true;
        changed = true;
      }
      return changed;
    };

    const applyConfirmedPollsToTweet = (tw, acctUid) => {
      if (!tw || !acctUid || confirmedPollsByKey.size === 0) return;
      if (tw.poll && tw.id) {
        const rec = confirmedPollsByKey.get(`${acctUid}|${tw.id}`);
        if (rec) applyPollConfirmationRecord(tw.poll, rec);
      }
      if (tw.quoted && tw.quoted.poll && tw.quoted.id) {
        const qRec = confirmedPollsByKey.get(`${acctUid}|${tw.quoted.id}`);
        if (qRec) applyPollConfirmationRecord(tw.quoted.poll, qRec);
      }
    };

    const recordConfirmedPoll = (acctUid, tweetId, { cardUri = '', selectedChoiceIndex = 0, isFinal = false, counts = null } = {}) => {
      const uid = String(acctUid || '').trim();
      const tid = String(tweetId || '').trim();
      if (!uid || !tid) return;
      const key = `${uid}|${tid}`;
      const prev = confirmedPollsByKey.get(key);
      const mergedCounts = new Map(prev && prev.counts instanceof Map ? prev.counts : []);
      if (counts instanceof Map) {
        for (const [k, v] of counts.entries()) {
          if (typeof v === 'number' && Number.isFinite(v)) mergedCounts.set(k, v);
        }
      }
      const rec = {
        cardUri: String(cardUri || prev?.cardUri || ''),
        selectedChoiceIndex: selectedChoiceIndex > 0 ? selectedChoiceIndex : prev?.selectedChoiceIndex || 0,
        isFinal: Boolean(isFinal || prev?.isFinal),
        counts: mergedCounts,
      };
      if (confirmedPollsByKey.size >= 300 && !confirmedPollsByKey.has(key)) {
        const oldest = confirmedPollsByKey.keys().next().value;
        if (oldest !== undefined) confirmedPollsByKey.delete(oldest);
      }
      confirmedPollsByKey.set(key, rec);
      if (uid === accountUid) {
        for (const tw of tweetsById.values()) {
          applyConfirmedPollsToTweet(tw, uid);
        }
      }
    };

    const clearConfirmedPolls = () => confirmedPollsByKey.clear();
    let meta = {
      bottomCursor: '',
      reachedEnd: false,
      loading: false,
      error: '',
      errorKind: '',
      homeRefresh: '',
    };

    const isEntryBlockedAuthor = (entry) => {
      if (
        typeof state === 'undefined' ||
        !state ||
        !state.config ||
        !state.config.hideBlockedTweetsInDom ||
        !state.blockedUserIds ||
        state.blockedUserIds.size === 0 ||
        !entry
      ) {
        return false;
      }
      const isUidBlocked = (uid) => {
        if (!uid) return false;
        const s = String(uid);
        if (state.unblockedInSession && state.unblockedInSession.has(s)) return false;
        return state.blockedUserIds.has(s);
      };
      const tw = entry.tweetId ? tweetsById.get(entry.tweetId) : null;
      if (tw && isUidBlocked(tw.authorId)) return true;
      if (entry.kind === 'thread' && Array.isArray(entry.threadTweetIds)) {
        for (let ti = 0; ti < entry.threadTweetIds.length; ti++) {
          const sub = tweetsById.get(entry.threadTweetIds[ti]);
          if (sub && isUidBlocked(sub.authorId)) return true;
        }
      }
      return false;
    };

    const entryHasMedia = (entry) => {
      const tw = entry && entry.tweetId ? tweetsById.get(entry.tweetId) : null;
      if (tw && Array.isArray(tw.media) && tw.media.length > 0) return true;
      if (entry && entry.kind === 'thread' && Array.isArray(entry.threadTweetIds)) {
        for (let ti = 0; ti < entry.threadTweetIds.length; ti++) {
          const subTw = tweetsById.get(entry.threadTweetIds[ti]);
          if (subTw && Array.isArray(subTw.media) && subTw.media.length > 0) {
            if (!entry.mediaTweetId) entry.mediaTweetId = subTw.id;
            return true;
          }
        }
      }
      return false;
    };

    const isSameEntryShape = (prev, next) => {
      if (prev === next) return true;
      if (!prev || !next) return false;
      if (
        prev.kind !== next.kind ||
        prev.tweetId !== next.tweetId ||
        prev.mediaTweetId !== next.mediaTweetId ||
        prev.pinned !== next.pinned ||
        (Number(prev.layoutRevision) || 0) !== (Number(next.layoutRevision) || 0)
      ) {
        return false;
      }
      const a = Array.isArray(prev.threadTweetIds) ? prev.threadTweetIds : null;
      const b = Array.isArray(next.threadTweetIds) ? next.threadTweetIds : null;
      if (!a && !b) return true;
      if (!a || !b || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
      }
      return true;
    };

    const rebuildVisibleProjections = () => {
      entries = [];
      mediaEntries = [];
      entryByKey.clear();
      entryOrderByKey.clear();
      mediaOrderByKey.clear();
      for (let i = 0; i < rawEntries.length; i++) {
        const entry = rawEntries[i];
        if (!entry || !entry.key || entry.promoted) continue;
        if (isEntryBlockedAuthor(entry)) continue;
        entryByKey.set(entry.key, entry);
        entryOrderByKey.set(entry.key, entries.length);
        entries.push(entry);
        if (entryHasMedia(entry)) {
          mediaOrderByKey.set(entry.key, mediaEntries.length);
          mediaEntries.push(entry);
        }
      }
    };

    const emit = (ev) => {
      for (const fn of listeners) {
        try {
          fn(ev);
        } catch (_) {}
      }
    };

    const reset = ({ feedKey: nextKey = '', accountUid: nextUid = '' } = {}) => {
      cursor = null;
      feedKey = String(nextKey || '');
      accountUid = String(nextUid || '');
      rawEntries = [];
      rawEntryByKey.clear();
      entries = [];
      mediaEntries = [];
      entryByKey.clear();
      entryOrderByKey.clear();
      mediaOrderByKey.clear();
      tweetsById.clear();
      viewerById.clear();
      confirmedPollsByKey.clear();
      meta = { bottomCursor: '', reachedEnd: false, loading: false, error: '', errorKind: '', homeRefresh: '' };
      version++;
      emit({ type: 'reset', version, feedKey, accountUid });
    };

    const refreshBlockedFilter = () => {
      if (rawEntries.length === 0) return false;
      const prevKeys = entries.map((e) => e.key);
      rebuildVisibleProjections();
      let changed = prevKeys.length !== entries.length;
      if (!changed) {
        for (let i = 0; i < prevKeys.length; i++) {
          if (prevKeys[i] !== entries[i].key) {
            changed = true;
            break;
          }
        }
      }
      if (!changed) return false;
      version++;
      emit({
        type: 'filter',
        version,
        appendedKeys: [],
        updatedKeys: [],
        meta,
      });
      return true;
    };

    // Entries and normalized records grow independently (a thread has several tweets).
    // Only the ordered entry list is spliced. Record arrays remain append-only.
    const syncSession = (session, force = false) => {
      const prev = cursor;
      const replace = force || prev?.session !== session || session.feedKey !== feedKey ||
        session.accountUid !== accountUid || session.entries.length < prev.entries ||
        session.tweets.length < prev.tweets || session.viewers.length < prev.viewers;
      const reordered = !replace && prev.order !== session.orderVersion;
      const start = replace ? 0 : prev.entries;
      cursor = { session, order: session.orderVersion, entries: session.entries.length,
        tweets: session.tweets.length, viewers: session.viewers.length };
      return syncSnapshot({
        feedKey: session.feedKey, accountUid: session.accountUid,
        bottomCursor: session.bottomCursor, loading: session.loading,
        reachedEnd: session.reachedEnd, error: session.error, errorKind: session.errorKind,
        homeRefresh: session.homeRefresh,
        mode: replace ? 'replace' : reordered ? 'prepend' : 'append',
        normalizedEntries: reordered ? session.entries : session.entries.slice(start),
        tweets: session.tweets.slice(replace ? 0 : prev.tweets),
        viewers: session.viewers.slice(replace ? 0 : prev.viewers),
      });
    };

    const syncSnapshot = ({
      feedKey: nextKey,
      accountUid: nextUid,
      normalizedEntries = [],
      tweets = [],
      viewers = [],
      bottomCursor = '',
      reachedEnd = false,
      loading = false,
      error = '',
      errorKind = '',
      homeRefresh = '',
      mode = 'append',
    } = {}) => {
      const k = String(nextKey || '');
      const u = String(nextUid || '');
      const acctChanged = u !== accountUid;
      const switched = k !== feedKey || acctChanged || mode === 'replace';
      let structuralChange = false;
      let needsRebuild = false;
      const appendedKeys = [];
      const updatedKeys = [];
      const prevByKeyForPrepend = !switched && mode === 'prepend' ? new Map(rawEntryByKey) : null;

      if (switched) {
        feedKey = k;
        accountUid = u;
        rawEntries = [];
        rawEntryByKey.clear();
        entries = [];
        mediaEntries = [];
        entryByKey.clear();
        entryOrderByKey.clear();
        mediaOrderByKey.clear();
        tweetsById.clear();
        if (acctChanged) {
          viewerById.clear();
          confirmedPollsByKey.clear();
        } else if (viewerById.size > 400) {
          for (const [vid, vst] of viewerById.entries()) {
            if (!vst || !Object.keys(vst.actions).length) viewerById.delete(vid);
          }
        }
        structuralChange = true;
      }

      // A batch inserted after pins changes both order indexes, but the tweet
      // and action maps are still valid. Rebuild only the ordered projections.
      if (!switched && mode === 'prepend') {
        rawEntries = [];
        rawEntryByKey.clear();
        entries = [];
        mediaEntries = [];
        entryByKey.clear();
        entryOrderByKey.clear();
        mediaOrderByKey.clear();
        structuralChange = true;
      }

      for (const tw of tweets) {
        if (!tw || !tw.id) continue;
        const prevTw = tweetsById.get(tw.id);
        if (prevTw && prevTw.feedbackAction && !tw.feedbackAction) {
          tw.feedbackAction = prevTw.feedbackAction;
        }
        applyConfirmedPollsToTweet(tw, accountUid);
        tweetsById.set(tw.id, tw);
      }

      for (const v of viewers) {
        if (!v || !v.id) continue;
        const existing = viewerById.get(v.id);
        if (!existing) {
          viewerById.set(v.id, {
            favorited: typeof v.favorited === 'boolean' ? v.favorited : null,
            bookmarked: typeof v.bookmarked === 'boolean' ? v.bookmarked : null,
            retweeted: typeof v.retweeted === 'boolean' ? v.retweeted : null,
            favoriteCount: typeof v.favoriteCount === 'number' ? v.favoriteCount : null,
            retweetCount: typeof v.retweetCount === 'number' ? v.retweetCount : null,
            bookmarkCount: typeof v.bookmarkCount === 'number' ? v.bookmarkCount : null,
            actions: {},
          });
        } else reconcile(v);
      }

      for (const entry of normalizedEntries) {
        if (!entry || !entry.key || entry.promoted) continue;
        const existingRaw = rawEntryByKey.get(entry.key);
        if (existingRaw) {
          if (isSameEntryShape(existingRaw, entry)) continue;
          // During prepend rebuilds, never let a stale older duplicate overwrite a newer/richer entry already placed.
          if (
            !switched &&
            mode === 'prepend' &&
            (Number(entry.layoutRevision) || 0) < (Number(existingRaw.layoutRevision) || 0)
          ) {
            continue;
          }
          const nextEntry =
            (Number(entry.layoutRevision) || 0) <= (Number(existingRaw.layoutRevision) || 0)
              ? { ...entry, layoutRevision: (Number(existingRaw.layoutRevision) || 0) + 1 }
              : entry;
          const rawIdx = rawEntries.indexOf(existingRaw);
          if (rawIdx !== -1) rawEntries[rawIdx] = nextEntry;
          rawEntryByKey.set(nextEntry.key, nextEntry);
          updatedKeys.push(nextEntry.key);
          needsRebuild = true;
          structuralChange = true;
          continue;
        }
        if (prevByKeyForPrepend && prevByKeyForPrepend.has(entry.key)) {
          const prevEntry = prevByKeyForPrepend.get(entry.key);
          if (!isSameEntryShape(prevEntry, entry)) {
            const bumped =
              (Number(entry.layoutRevision) || 0) <= (Number(prevEntry.layoutRevision) || 0)
                ? { ...entry, layoutRevision: (Number(prevEntry.layoutRevision) || 0) + 1 }
                : entry;
            rawEntryByKey.set(bumped.key, bumped);
            rawEntries.push(bumped);
            updatedKeys.push(bumped.key);
            if (!isEntryBlockedAuthor(bumped)) {
              entryByKey.set(bumped.key, bumped);
              entryOrderByKey.set(bumped.key, entries.length);
              entries.push(bumped);
              if (entryHasMedia(bumped)) {
                mediaOrderByKey.set(bumped.key, mediaEntries.length);
                mediaEntries.push(bumped);
              }
            }
            structuralChange = true;
            continue;
          }
        }
        rawEntryByKey.set(entry.key, entry);
        rawEntries.push(entry);
        if (!isEntryBlockedAuthor(entry)) {
          entryByKey.set(entry.key, entry);
          entryOrderByKey.set(entry.key, entries.length);
          entries.push(entry);
          appendedKeys.push(entry.key);
          if (entryHasMedia(entry)) {
            mediaOrderByKey.set(entry.key, mediaEntries.length);
            mediaEntries.push(entry);
          }
          structuralChange = true;
        }
      }

      if (needsRebuild) {
        rebuildVisibleProjections();
      }

      const nextMeta = {
        bottomCursor: String(bottomCursor || ''),
        reachedEnd: Boolean(reachedEnd),
        loading: Boolean(loading),
        error: String(error || ''),
        errorKind: String(errorKind || ''),
        homeRefresh,
      };
      const metaChanged =
        meta.bottomCursor !== nextMeta.bottomCursor ||
        meta.reachedEnd !== nextMeta.reachedEnd ||
        meta.loading !== nextMeta.loading ||
        meta.error !== nextMeta.error ||
        meta.errorKind !== nextMeta.errorKind ||
        meta.homeRefresh !== nextMeta.homeRefresh;
      meta = nextMeta;

      if (structuralChange || metaChanged) {
        version++;
        emit({
          type: switched ? 'replace' : structuralChange ? mode : 'meta',
          version,
          appendedKeys,
          updatedKeys,
          meta,
        });
      }
      return { version, switched, appendedCount: appendedKeys.length, updatedCount: updatedKeys.length, metaChanged };
    };

    const setViewerState = (tweetId, patch, { expectedVersion, busy = false } = {}) => {
      const id = String(tweetId || '');
      if (!id || !patch || typeof patch !== 'object') return { ok: false, version: 0 };
      const cur = viewerById.get(id) || {
        favorited: null,
        bookmarked: null,
        retweeted: null,
        favoriteCount: null,
        retweetCount: null,
        bookmarkCount: null,
        actions: {},
      };
      const field = Object.keys(viewerActions).find(key => key in patch);
      if (!field) return { ok: false };
      const previous = cur.actions[field]?.version || 0;
      if (expectedVersion !== undefined && previous !== expectedVersion) {
        return { ok: false, version: previous, current: { ...cur } };
      }
      const prev = { ...cur };
      const next = {
        ...cur,
        ...patch,
        actions: { ...cur.actions, [field]: { version: previous + 1, busy, revision: ++revision } },
      };
      viewerById.set(id, next);
      emit({ type: 'viewer', tweetId: id, viewer: next, prev });
      return { ok: true, version: previous + 1, prev, next };
    };

    const getEntries = (contentMode) => (contentMode === 'media' ? mediaEntries : entries);

    const findNearestMediaAnchorKey = (entryKey) => {
      if (!entryKey || mediaEntries.length === 0) return mediaEntries[0] ? mediaEntries[0].key : '';
      if (mediaOrderByKey.has(entryKey)) return entryKey;
      const idx = entryOrderByKey.get(entryKey);
      if (idx === undefined) return mediaEntries[0].key;
      for (let i = idx + 1; i < entries.length; i++) {
        if (mediaOrderByKey.has(entries[i].key)) return entries[i].key;
      }
      for (let i = idx - 1; i >= 0; i--) {
        if (mediaOrderByKey.has(entries[i].key)) return entries[i].key;
      }
      return mediaEntries[0].key;
    };

    return {
      reset,
      refreshBlockedFilter,
      syncSession,
      syncSnapshot,
      setViewerState,
      reconcile,
      recordConfirmedPoll,
      clearConfirmedPolls,
      revision: () => revision,
      getFeedKey: () => feedKey,
      getAccountUid: () => accountUid,
      getVersion: () => version,
      getMeta: () => ({ ...meta }),
      getEntries,
      getRawEntries: () => rawEntries,
      getAllCount: () => entries.length,
      getRawAllCount: () => rawEntries.length,
      getMediaCount: () => mediaEntries.length,
      getEntry: (k) => entryByKey.get(k) || null,
      getEntryOrderIndex: (k) => (entryOrderByKey.has(k) ? entryOrderByKey.get(k) : -1),
      getTweet: (id) => tweetsById.get(id) || null,
      getViewer: (id) => viewerById.get(id) || null,
      getMediaOrderIndex: (k) => (mediaOrderByKey.has(k) ? mediaOrderByKey.get(k) : -1),
      findNearestMediaAnchorKey,
      subscribe: (fn) => {
        if (typeof fn === 'function') listeners.add(fn);
        return () => listeners.delete(fn);
      },
      dispose: () => {
        listeners.clear();
        rawEntries = [];
        rawEntryByKey.clear();
        entries = [];
        mediaEntries = [];
        entryByKey.clear();
        entryOrderByKey.clear();
        mediaOrderByKey.clear();
        tweetsById.clear();
        viewerById.clear();
      },
    };
  }

  function createMasonryLayoutEngine() {
    const ALL_MODE_GAP = 0;
    const TALL_IMAGE_MAX_RATIO = 1.8;

    let columns = [];
    let colBottoms = [];
    const itemByKey = new Map();
    const heightCache = new Map();
    const MAX_HEIGHT_CACHE = 4000;

    let layoutEpoch = 0;
    let containerWidth = 0;
    let columnCount = 1;
    let colWidth = 360;
    let gridWidth = 360;
    let offsetX = 0;
    let gap = ALL_MODE_GAP;
    let totalHeight = 0;
    let shortestColumnBottom = 0;

    const makeCacheKey = (key, cw, expanded, rev = 0) =>
      `${key}|${Math.round(cw)}|${expanded ? 1 : 0}|${rev}`;

    const setCachedHeight = (cacheKey, h) => {
      heightCache.delete(cacheKey);
      if (heightCache.size >= MAX_HEIGHT_CACHE) {
        const firstKey = heightCache.keys().next().value;
        if (firstKey !== undefined) heightCache.delete(firstKey);
      }
      heightCache.set(cacheKey, h);
    };

    const computeAutoColumns = (availWidth, targetWidth) =>
      computeMasonryAutoColumns(availWidth, targetWidth, ALL_MODE_GAP);

    const cardMetrics = (cw, thread = false) => {
      const wide = cw >= 440;
      const narrow = cw < 350;
      const avatar = wide ? 40 : narrow ? (cw < 300 ? 24 : 28) : 32;
      const pad = wide ? 16 : narrow ? 10 : 14;
      const body = cw - 2 * pad - (wide || thread ? avatar + 8 : 0);
      return { wide, narrow, avatar, pad, body, header: wide || thread ? 22 : avatar + 4 };
    };

    const computeMediaBoxMetrics = (tweet, cw, thread = false) => {
      const media = tweet && Array.isArray(tweet.media) ? tweet.media : [];
      if (media.length === 0) return { width: 0, height: 0, ratio: 0, isTall: false, isPortraitBox: false };
      const innerW = Math.max(120, cardMetrics(cw, thread).body - 2);
      if (media.length === 1) {
        const m = media[0];
        const mw = Number(m.width) || 0;
        const mh = Number(m.height) || 0;
        const rawHw = mw > 0 && mh > 0 ? mh / mw : 0.75;
        const isVideo = m.type === 'video' || m.type === 'animated_gif' || m.hlsOnly;
        const isTall = !isVideo && rawHw > TALL_IMAGE_MAX_RATIO;
        const isPortrait = rawHw > 1.02;

        if (isPortrait) {
          // Cap portrait photos & videos so they never stretch across the entire column and tower vertically
          const maxPortraitH = Math.min(440, Math.max(260, Math.round(innerW * 1.15)));
          const effHw = isVideo ? Math.min(1.85, rawHw) : Math.min(isTall ? 1.55 : TALL_IMAGE_MAX_RATIO, rawHw);
          const naturalH = Math.round(innerW * effHw);
          const height = Math.min(maxPortraitH, naturalH);
          const minBoxW = Math.min(innerW, Math.max(168, Math.round(innerW * 0.44)));
          const width = Math.min(innerW, Math.max(minBoxW, Math.round(height / effHw)));
          return {
            width,
            height,
            ratio: height / Math.max(1, width),
            isTall,
            isPortraitBox: width < innerW - 2,
          };
        }

        const hw = Math.max(isVideo ? 0.48 : 0.42, rawHw);
        const maxNonPortraitH = 460;
        const naturalH = Math.round(innerW * hw);
        if (naturalH > maxNonPortraitH) {
          const height = maxNonPortraitH;
          const width = Math.min(innerW, Math.max(180, Math.round(height / hw)));
          return {
            width,
            height,
            ratio: hw,
            isTall: false,
            isPortraitBox: width < innerW - 2,
          };
        }
        return { width: innerW, height: naturalH, ratio: hw, isTall: false, isPortraitBox: false };
      }
      if (media.length === 2) {
        return { width: innerW, height: Math.min(420, Math.round(innerW * 0.65)), ratio: 0.65, isTall: false, isPortraitBox: false };
      }
      if (media.length === 3) {
        return { width: innerW, height: Math.min(440, Math.round(innerW * 0.78)), ratio: 0.78, isTall: false, isPortraitBox: false };
      }
      return { width: innerW, height: Math.min(460, Math.round(innerW * 0.9)), ratio: 0.9, isTall: false, isPortraitBox: false };
    };

    const textHeight = (tw, width, maxLines) => {
      const hasAutoTrans = Boolean(tw && tw.translation && tw.translation.autoTranslated && tw.translation.text);
      const displayStr = hasAutoTrans ? tw.translation.text : (tw && tw.text) || '';
      const len = hasAutoTrans ? displayStr.length : (tw && (tw.displayTextLength || displayStr.length)) || 0;
      if (!len) return 0;
      const perLine = Math.max(1, Math.floor(width / 11.5));
      let lines = Math.ceil(len / perLine);
      if (displayStr.includes('\n')) {
        lines = 0;
        for (const part of displayStr.split('\n')) {
          lines += Math.max(1, Math.ceil(part.length / perLine));
          if (lines >= maxLines) break;
        }
      }
      return Math.min(maxLines, lines) * 20 + (hasAutoTrans ? 21 : 0);
    };
    const estimateCardHeight = (entry, tweet, cw, expanded, getTweet) => {
      if (!tweet) return 120;
      const mediaMetrics = computeMediaBoxMetrics(tweet, cw);
      if (entry.kind === 'thread' && Array.isArray(entry.threadTweetIds) && entry.threadTweetIds.length >= 2) {
        const ids = entry.threadTweetIds;
        const shown = ids.length > 3 ? [ids[0], ids[ids.length - 1]] : ids;
        const m = cardMetrics(cw, true);
        let th = 25 + 32 + 28 + (entry.pinned ? 25 : 0) + (ids.length > 3 ? 30 : 0);
        for (const id of shown) {
          const sub = getTweet?.(id);
          if (!sub) continue;
          const mediaH = computeMediaBoxMetrics(sub, cw, true).height;
          const pollH = sub.poll && Array.isArray(sub.poll.choices) ? sub.poll.choices.length * 38 + 30 : 0;
          const cnH = sub.communityNote ? 62 + Math.min(8, Math.ceil((sub.communityNote.text?.length || 0) / Math.max(16, Math.floor(m.body / 11)))) * 19 : 0;
          th += Math.max(m.avatar, m.header + textHeight(sub, m.body, 4)
            + (mediaH ? mediaH + 10 : 0) + pollH + cnH + (sub.visibility?.softInterventionText ? 36 : 0)) + 10;
        }
        return th - 8;
      }
      const m = cardMetrics(cw);
      let h = 25 + m.header + 32; // padding and border, author, actions
      if (entry.pinned) h += 25;
      if (entry.repostedBy) h += 25;
      if (tweet.inReplyToScreenName) h += 20;
      h += textHeight(tweet, m.body, expanded ? Infinity : 4);
      if (mediaMetrics.height > 0) h += mediaMetrics.height + 10;
      if (tweet.poll && Array.isArray(tweet.poll.choices)) {
        h += tweet.poll.choices.length * 38 + 30;
      }
      if (tweet.quoted) {
        h += 56 + textHeight(tweet.quoted, m.body - 26, 3);
        if (Array.isArray(tweet.quoted.media) && tweet.quoted.media.length > 0) {
          const qInnerW = Math.max(100, m.body - 26);
          const qm0 = tweet.quoted.media[0];
          const qRatio =
            tweet.quoted.media.length === 1 && qm0 && qm0.width > 0 && qm0.height > 0
              ? Math.max(0.45, Math.min(1.05, qm0.height / qm0.width))
              : 0.56;
          h += Math.min(260, Math.max(110, Math.round(qInnerW * qRatio))) + 10;
        }
        if (tweet.quoted.poll && Array.isArray(tweet.quoted.poll.choices)) {
          h += tweet.quoted.poll.choices.length * 36 + 26;
        }
        if (tweet.quoted.communityNote) {
          const qCnChars = (tweet.quoted.communityNote.text || '').length;
          h += 62 + Math.min(8, Math.max(1, Math.ceil(qCnChars / Math.max(16, Math.floor((m.body - 24) / 11))))) * 19;
        }
      }
      else if (tweet.card) h += tweet.card.imgUrl ? Math.round(m.body / 1.91) + 64 : 64;
      if (tweet.communityNote) {
        const cnChars = (tweet.communityNote.text || '').length;
        h += 68 + Math.min(10, Math.max(1, Math.ceil(cnChars / Math.max(16, Math.floor(m.body / 11))))) * 19;
      }
      if (tweet.visibility && tweet.visibility.softInterventionText) h += 36;
      return Math.max(96, Math.round(h));
    };

    const pickShortestColumn = () => {
      let best = 0;
      let bestY = colBottoms[0] || 0;
      for (let c = 1; c < columnCount; c++) {
        if (colBottoms[c] < bestY) {
          bestY = colBottoms[c];
          best = c;
        }
      }
      return best;
    };

    const recomputeBounds = () => {
      let maxB = 0;
      let minB = Infinity;
      for (let c = 0; c < columnCount; c++) {
        const b = colBottoms[c] || 0;
        if (b > maxB) maxB = b;
        if (b < minB) minB = b;
      }
      totalHeight = maxB;
      shortestColumnBottom = minB === Infinity ? 0 : minB;
    };

    const placeOneEntry = (entry, tweet, expandedKeys, getTweet) => {
      if (!entry || itemByKey.has(entry.key)) return null;
      const expanded = Boolean(expandedKeys && expandedKeys.has(entry.key));
      const revision = entry.layoutRevision || 0;
      const cKey = makeCacheKey(entry.key, colWidth, expanded, revision);
      const cachedH = heightCache.get(cKey);
      const h =
        typeof cachedH === 'number' && cachedH > 40
          ? cachedH
          : estimateCardHeight(entry, tweet, colWidth, expanded, getTweet);
      const col = pickShortestColumn();
      const colArr = columns[col];
      const top = colArr.length > 0 ? colBottoms[col] + gap : 0;
      const item = {
        key: entry.key,
        col,
        idxInCol: colArr.length,
        revision,
        x: Math.round(offsetX + col * (colWidth + gap)),
        top,
        width: colWidth,
        height: h,
        bottom: top + h,
        measured: typeof cachedH === 'number' && cachedH > 40,
      };
      colArr.push(item);
      colBottoms[col] = item.bottom;
      itemByKey.set(entry.key, item);
      return item;
    };

    const layoutAll = ({
      entries = [],
      getTweet,
      containerWidth: nextContainerW,
      columnCount: nextCols,
      colWidth: explicitColW,
      offsetX: explicitOffsetX,
      gap: nextGap,
      expandedKeys,
    }) => {
      layoutEpoch++;
      const defaultGap = ALL_MODE_GAP;
      gap = nextGap !== undefined ? Math.max(0, Number(nextGap) || 0) : defaultGap;
      containerWidth = Math.max(260, Math.floor(Number(nextContainerW) || 600));
      columnCount = Math.max(1, Math.min(14, Math.floor(Number(nextCols) || 1)));
      const maxFitColW = Math.max(
        180,
        Math.floor((containerWidth - gap * (columnCount - 1)) / columnCount)
      );
      colWidth =
        explicitColW !== undefined && Number(explicitColW) > 0
          ? Math.max(180, Math.min(maxFitColW, Math.floor(Number(explicitColW))))
          : maxFitColW;
      gridWidth = columnCount * colWidth + gap * (columnCount - 1);
      offsetX =
        explicitOffsetX !== undefined
          ? Math.max(0, Math.floor(Number(explicitOffsetX) || 0))
          : Math.max(0, Math.floor((containerWidth - gridWidth) / 2));

      columns = Array.from({ length: columnCount }, () => []);
      colBottoms = new Array(columnCount).fill(0);
      itemByKey.clear();

      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const tw = entry && entry.tweetId && getTweet ? getTweet(entry.tweetId) : null;
        placeOneEntry(entry, tw, expandedKeys, getTweet);
      }
      recomputeBounds();
      return {
        layoutEpoch,
        columnCount,
        colWidth,
        gridWidth,
        offsetX,
        totalHeight,
        shortestColumnBottom,
      };
    };

    const appendEntries = ({ entries = [], getTweet, expandedKeys }) => {
      let added = 0;
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (!entry || itemByKey.has(entry.key)) continue;
        const tw = entry.tweetId && getTweet ? getTweet(entry.tweetId) : null;
        if (placeOneEntry(entry, tw, expandedKeys, getTweet)) added++;
      }
      if (added > 0) recomputeBounds();
      return { added, totalHeight, shortestColumnBottom };
    };

    const applyMeasuredHeights = (measuredMap, expandedKeys) => {
      if (!measuredMap || measuredMap.size === 0) {
        return { changed: false, totalHeight, shortestColumnBottom };
      }
      const dirtyFromByCol = new Map();
      for (const [key, rawH] of measuredMap.entries()) {
        const item = itemByKey.get(key);
        if (!item) continue;
        const nextH = Math.max(60, Math.round(Number(rawH) || 0));
        const expanded = Boolean(expandedKeys && expandedKeys.has(key));
        if (!Number.isFinite(rawH) || rawH <= 40) continue;
        const cKey = makeCacheKey(key, colWidth, expanded, item.revision);
        if (item.height === nextH && item.measured && heightCache.get(cKey) === nextH) continue;
        setCachedHeight(cKey, nextH);
        item.measured = true;
        if (nextH === item.height) continue;
        item.height = nextH;
        const prevDirty = dirtyFromByCol.get(item.col);
        if (prevDirty === undefined || item.idxInCol < prevDirty) {
          dirtyFromByCol.set(item.col, item.idxInCol);
        }
      }
      if (dirtyFromByCol.size === 0) {
        return { changed: false, totalHeight, shortestColumnBottom };
      }
      // Keep the sorted column arrays. Only mounted cards need DOM writes.
      for (const [col, startIdx] of dirtyFromByCol.entries()) {
        const colArr = columns[col];
        let y = startIdx > 0 ? colArr[startIdx - 1].bottom + gap : 0;
        for (let i = startIdx; i < colArr.length; i++) {
          const it = colArr[i];
          it.top = y;
          it.bottom = y + it.height;
          y = it.bottom + gap;
        }
        colBottoms[col] = colArr.length > 0 ? colArr[colArr.length - 1].bottom : 0;
      }
      recomputeBounds();
      return { changed: true, totalHeight, shortestColumnBottom };
    };

    const queryVisible = (viewTop, viewBottom, overscanTop = 700, overscanBottom = 1100) => {
      const minY = viewTop - overscanTop;
      const maxY = viewBottom + overscanBottom;
      const out = [];
      for (let c = 0; c < columnCount; c++) {
        const colArr = columns[c];
        const len = colArr.length;
        if (len === 0) continue;
        let lo = 0;
        let hi = len - 1;
        let first = len;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (colArr[mid].bottom >= minY) {
            first = mid;
            hi = mid - 1;
          } else {
            lo = mid + 1;
          }
        }
        for (let i = first; i < len; i++) {
          const it = colArr[i];
          if (it.top > maxY) break;
          out.push(it);
        }
      }
      return out;
    };

    const captureAnchor = (viewTop, stickyInset = 0) => {
      const refY = Math.max(0, viewTop + stickyInset);
      let best = null;
      let bestDist = Infinity;
      for (let c = 0; c < columnCount; c++) {
        const colArr = columns[c];
        if (colArr.length === 0) continue;
        let lo = 0;
        let hi = colArr.length - 1;
        let idx = colArr.length - 1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (colArr[mid].bottom >= refY) {
            idx = mid;
            hi = mid - 1;
          } else {
            lo = mid + 1;
          }
        }
        const cand = colArr[idx];
        if (!cand) continue;
        const dist = Math.abs(cand.top - refY);
        if (dist < bestDist) {
          bestDist = dist;
          best = cand;
        }
      }
      if (!best) return null;
      return {
        entryKey: best.key,
        offsetInView: best.top - refY,
        col: best.col,
      };
    };

    const resolveAnchorScrollTop = (anchor, stickyInset = 0) => {
      if (!anchor || !anchor.entryKey) return null;
      const item = itemByKey.get(anchor.entryKey);
      if (!item) return null;
      return Math.round(item.top - anchor.offsetInView - stickyInset);
    };

    return {
      computeAutoColumns,
      cardMetrics,
      computeMediaBoxMetrics,
      layoutAll,
      appendEntries,
      applyMeasuredHeights,
      queryVisible,
      captureAnchor,
      resolveAnchorScrollTop,
      getItem: (key) => itemByKey.get(key) || null,
      getState: () => ({
        layoutEpoch,
        containerWidth,
        columnCount,
        colWidth,
        gridWidth,
        offsetX,
        gap,
        totalHeight,
        shortestColumnBottom,
        itemCount: itemByKey.size,
      }),
      clearHeightCache: () => heightCache.clear(),
      invalidate: (entry) => {
        entry.layoutRevision = (entry.layoutRevision || 0) + 1;
        const item = itemByKey.get(entry.key);
        if (item) {
          item.revision = entry.layoutRevision;
          item.measured = false;
        }
      },
    };
  }

  // ---- Adapter Layer (ScrollAdapter + Likes Data/Action Bridge) -----------
  function markMasonryOwn(el) {
    if (!el || el.nodeType !== 1) return el;
    el.setAttribute('data-xenh-own', '1');
    el._xenhOwn = true;
    return el;
  }

  function resolveMasonryScrollerEl() {
    const main = document.querySelector('main[role="main"], main');
    if (!main) return null;
    if (!main.hasAttribute('role')) {
      // New X (x-web): use the full-viewport outer shell wrapping nav + main + aside so mouse wheel
      // scrolling works on both sides of the viewport, matching Classic X's scroller behavior.
      const p1 = main.parentElement;
      const p2 = p1 && p1.parentElement;
      const p3 = p2 && p2.parentElement;
      if (
        p3 &&
        p3 !== document.body &&
        p3 !== document.documentElement &&
        p2.querySelector('nav')
      ) {
        return p3;
      }
      return main;
    }
    const parent = main.parentElement;
    if (
      parent &&
      parent !== document.body &&
      parent !== document.documentElement &&
      parent.id !== 'react-root' &&
      parent.querySelector('header[role="banner"]')
    ) {
      return parent;
    }
    return main;
  }

  function createMasonrySidebarStickyController() {
    const DISTANCE_FROM_BOTTOM = 10;
    let scroller = null;
    let containerEl = null;
    let spacerEl = null;
    let contentEl = null;
    let contentRo = null;
    let marginTop = 0;
    let topBound = -Infinity;
    let botBound = Infinity;
    let prevScrollTop = 0;
    let scrollingDown = true;

    const roundDpr = (px) => {
      const dpr = window.devicePixelRatio || 1;
      return Math.round(px * dpr) / dpr;
    };

    const resolveSidebarParts = (sc) => {
      if (!sc || !sc.isConnected || sc.tagName === 'MAIN') return null;
      const sidebarRoot =
        sc.querySelector('[data-testid="sidebarColumn"]') ||
        sc.querySelector('main:not([role]) ~ aside');
      if (!sidebarRoot || !sc.contains(sidebarRoot)) return null;
      const wrap = sidebarRoot.firstElementChild;
      if (!wrap || wrap.children.length < 2) return null;
      const spacer = wrap.children[0];
      const content = wrap.children[1];
      if (!spacer || !content || spacer.childElementCount > 0) return null;
      return { wrap, spacer, content };
    };

    const clearMarkers = () => {
      if (contentRo) {
        try {
          contentRo.disconnect();
        } catch (_) {}
        contentRo = null;
      }
      if (containerEl) {
        containerEl.removeAttribute('data-xenh-masonry-sb-wrap');
        containerEl.style.removeProperty('--xenh-masonry-sb-min-h');
      }
      if (spacerEl) {
        spacerEl.removeAttribute('data-xenh-masonry-sb-spacer');
        spacerEl.style.removeProperty('--xenh-masonry-sb-mt');
      }
      if (contentEl) {
        contentEl.removeAttribute('data-xenh-masonry-sb-content');
        contentEl.style.removeProperty('--xenh-masonry-sb-top');
        contentEl.style.removeProperty('--xenh-masonry-sb-bottom');
      }
      containerEl = null;
      spacerEl = null;
      contentEl = null;
    };

    const update = ({ knownContentHeight = null, usePrevScrollTop = false, resetMargin = false } = {}) => {
      if (!scroller || !scroller.isConnected) return;
      if (
        !containerEl ||
        !containerEl.isConnected ||
        !spacerEl ||
        !spacerEl.isConnected ||
        !contentEl ||
        !contentEl.isConnected
      ) {
        return;
      }
      const scRect = scroller.getBoundingClientRect();
      const cRect = containerEl.getBoundingClientRect();
      const contentH =
        knownContentHeight !== null && Number.isFinite(knownContentHeight)
          ? knownContentHeight
          : contentEl.getBoundingClientRect().height;
      if (!Number.isFinite(contentH) || contentH <= 0) return;

      const vh = scroller.clientHeight || window.innerHeight || 0;
      if (vh <= 0) return;

      const scrollTop = scroller.scrollTop || 0;
      const cTopInScroller = cRect.top - scRect.top;
      const padB = Number.parseFloat(getComputedStyle(document.body).paddingBottom) || 0;

      const nextBotBound = Math.max(0, scrollTop + cTopInScroller);
      const fitsInViewport = nextBotBound + contentH <= vh - padB;
      const nextTopBound = fitsInViewport ? nextBotBound : vh - padB - contentH - DISTANCE_FROM_BOTTOM;

      let nextMarginTop = 0;
      if (!fitsInViewport && !resetMargin && scrollTop > 0) {
        const refCTop = usePrevScrollTop ? nextBotBound - prevScrollTop : cTopInScroller;
        const curTopBound = Number.isFinite(topBound) ? topBound : nextTopBound;
        const curBotBound = Number.isFinite(botBound) ? botBound : nextBotBound;
        const curVisualTop = Math.min(Math.max(refCTop + marginTop, curTopBound), curBotBound);
        const wasPinnedBottom = curVisualTop === curTopBound && curVisualTop < curBotBound;
        const anchorTop = wasPinnedBottom
          ? nextTopBound
          : Math.min(Math.max(curVisualTop, nextTopBound), nextBotBound);
        const rawMargin = anchorTop - refCTop;
        const maxMargin = Math.max(0, cRect.height - contentH);
        nextMarginTop = Math.min(Math.max(rawMargin, 0), maxMargin);
      }

      botBound = nextBotBound;
      topBound = nextTopBound;
      marginTop = nextMarginTop;

      containerEl.style.setProperty('--xenh-masonry-sb-min-h', `${roundDpr(contentH)}px`);
      spacerEl.style.setProperty('--xenh-masonry-sb-mt', `${roundDpr(marginTop)}px`);
      contentEl.style.setProperty('--xenh-masonry-sb-top', `${roundDpr(topBound)}px`);
      contentEl.style.setProperty(
        '--xenh-masonry-sb-bottom',
        fitsInViewport ? 'auto' : `${roundDpr(vh - contentH - botBound)}px`
      );
    };

    const ensureConnected = (nextScroller) => {
      if (nextScroller) scroller = nextScroller;
      if (!scroller || !scroller.isConnected) {
        clearMarkers();
        return false;
      }
      // Fast path during 60–240Hz scroll: skip repeated querySelector when cached sidebar nodes stay connected
      if (
        containerEl &&
        containerEl.isConnected &&
        spacerEl &&
        spacerEl.isConnected &&
        contentEl &&
        contentEl.isConnected &&
        scroller.contains(containerEl) &&
        containerEl.getAttribute('data-xenh-masonry-sb-wrap') === '1'
      ) {
        return true;
      }
      const parts = resolveSidebarParts(scroller);
      if (!parts) {
        clearMarkers();
        return false;
      }
      if (
        containerEl === parts.wrap &&
        spacerEl === parts.spacer &&
        contentEl === parts.content &&
        containerEl.getAttribute('data-xenh-masonry-sb-wrap') === '1'
      ) {
        return true;
      }
      clearMarkers();
      containerEl = parts.wrap;
      spacerEl = parts.spacer;
      contentEl = parts.content;
      containerEl.setAttribute('data-xenh-masonry-sb-wrap', '1');
      spacerEl.setAttribute('data-xenh-masonry-sb-spacer', '1');
      contentEl.setAttribute('data-xenh-masonry-sb-content', '1');
      marginTop = 0;
      topBound = -Infinity;
      botBound = Infinity;
      prevScrollTop = scroller.scrollTop || 0;
      scrollingDown = true;

      if (typeof ResizeObserver === 'function') {
        contentRo = new ResizeObserver((entries) => {
          const h = entries[0]?.borderBoxSize?.[0]?.blockSize;
          update({ knownContentHeight: Number.isFinite(h) ? h : null });
        });
        contentRo.observe(contentEl);
      }
      update({ resetMargin: prevScrollTop <= 0 });
      return true;
    };

    const onScroll = () => {
      if (!scroller || !scroller.isConnected) return;
      if (!ensureConnected(scroller)) return;
      const st = scroller.scrollTop || 0;
      const dy = st - prevScrollTop;
      if (st <= 0.5 && marginTop > 0) {
        prevScrollTop = st;
        scrollingDown = true;
        update({ resetMargin: true });
        return;
      }
      if (Math.abs(dy) < 0.5) return;
      const nextDown = dy > 0;
      if (nextDown !== scrollingDown) {
        scrollingDown = nextDown;
        update({ usePrevScrollTop: true });
      }
      prevScrollTop = st;
    };

    const onProgrammaticScroll = (delta) => {
      if (!scroller || !scroller.isConnected) return;
      const st = scroller.scrollTop || 0;
      if (st <= 0.5) {
        prevScrollTop = 0;
        scrollingDown = true;
        if (ensureConnected(scroller)) update({ resetMargin: true });
        return;
      }
      prevScrollTop = st;
      if (!ensureConnected(scroller)) return;
      if (marginTop > 0 && Number.isFinite(delta) && Math.abs(delta) >= 0.5) {
        const cRect = containerEl.getBoundingClientRect();
        const contentH = contentEl.getBoundingClientRect().height;
        const maxMargin = Math.max(0, cRect.height - contentH);
        marginTop = Math.min(Math.max(marginTop + delta, 0), maxMargin);
        spacerEl.style.setProperty('--xenh-masonry-sb-mt', `${roundDpr(marginTop)}px`);
      }
    };

    const sync = ({ reset = false } = {}) => {
      if (!scroller || !scroller.isConnected) return;
      if (!ensureConnected(scroller)) return;
      prevScrollTop = scroller.scrollTop || 0;
      if (reset) scrollingDown = true;
      update({ resetMargin: reset || prevScrollTop <= 0 });
    };

    const detach = ({ notifyNativeResize = false } = {}) => {
      clearMarkers();
      scroller = null;
      marginTop = 0;
      topBound = -Infinity;
      botBound = Infinity;
      prevScrollTop = 0;
      scrollingDown = true;
      if (notifyNativeResize) {
        requestAnimationFrame(() => {
          try {
            window.dispatchEvent(new Event('resize'));
          } catch (_) {}
        });
      }
    };

    return {
      ensureConnected,
      onScroll,
      onProgrammaticScroll,
      sync,
      detach,
    };
  }

  function createElementScrollAdapter({ getScroller, getStage, onScroll, onResize }) {
    let attached = false;
    let scroller = null;
    let ro = null;
    const sidebarSticky = createMasonrySidebarStickyController();
    let stageOffsetTop = 0;
    let viewportHeight = 900;
    let lastScrollTop = 0;
    let lastScrollTs = 0;
    let velocityPxPerMs = 0;
    let prevWindowScrollY = 0;
    let entryHref = '';

    const measureStageOffset = () => {
      if (!scroller || !scroller.isConnected) return;
      viewportHeight = scroller.clientHeight || window.innerHeight || 900;
      const stageEl = typeof getStage === 'function' ? getStage() : null;
      if (stageEl && stageEl.isConnected) {
        const scRect = scroller.getBoundingClientRect();
        const stRect = stageEl.getBoundingClientRect();
        stageOffsetTop = Math.max(0, Math.round(stRect.top - scRect.top + scroller.scrollTop));
      } else {
        stageOffsetTop = 0;
      }
    };

    const getSnapshot = () => {
      if (!scroller || !scroller.isConnected) {
        return {
          scrollTop: 0,
          scrollHeight: 0,
          rawLocalTop: -stageOffsetTop,
          localTop: 0,
          localBottom: viewportHeight,
          viewportHeight,
          velocity: 0,
          stageOffsetTop,
        };
      }
      const st = scroller.scrollTop || 0;
      const rawLocalTop = st - stageOffsetTop;
      const localTop = Math.max(0, rawLocalTop);
      return {
        scrollTop: st,
        scrollHeight: scroller.scrollHeight || 0,
        rawLocalTop,
        localTop,
        localBottom: localTop + viewportHeight,
        viewportHeight,
        velocity: performance.now() - lastScrollTs > 180 ? 0 : velocityPxPerMs,
        stageOffsetTop,
      };
    };

    const onScrollerScroll = () => {
      if (!scroller) return;
      const now = performance.now();
      const st = scroller.scrollTop || 0;
      const dt = Math.max(1, now - (lastScrollTs || now));
      const instVel = Math.abs(st - lastScrollTop) / dt;
      velocityPxPerMs = dt > 220 ? instVel : velocityPxPerMs * 0.55 + instVel * 0.45;
      lastScrollTop = st;
      lastScrollTs = now;
      if (attached) {
        sidebarSticky.onScroll();
        onScroll?.();
      }
    };

    const onWindowResize = () => {
      if (!attached) return;
      measureStageOffset();
      sidebarSticky.sync();
      if (typeof onResize === 'function') onResize(getSnapshot());
    };

    const onWindowKeyDown = (e) => {
      if (!attached || !scroller || !scroller.isConnected) return;
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key;
      if (
        key !== ' ' &&
        key !== 'PageDown' &&
        key !== 'PageUp' &&
        key !== 'Home' &&
        key !== 'End' &&
        key !== 'ArrowDown' &&
        key !== 'ArrowUp'
      ) {
        return;
      }
      if (e.shiftKey && key !== ' ') return;
      if (
        hasNativeOverlayDialog() ||
        document.getElementById('xenh-masonry-lightbox') ||
        document.getElementById('xenh-masonry-popover') ||
        document.getElementById('xenh-panel-modal') ||
        document.getElementById('xenh-confirm-backdrop') ||
        document.getElementById('xenh-stitch-backdrop') ||
        document.getElementById('xenh-likes-img-lightbox')
      ) {
        return;
      }
      const active = document.activeElement;
      const tgt = e.target;
      const isEditableOrControl = (el) => {
        if (!el || el.nodeType !== 1) return false;
        const tag = el.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) return true;
        const role = el.getAttribute && el.getAttribute('role');
        if (
          role === 'textbox' ||
          role === 'combobox' ||
          role === 'slider' ||
          role === 'menuitem' ||
          role === 'option' ||
          role === 'tab' ||
          role === 'dialog' ||
          role === 'alertdialog'
        ) {
          return true;
        }
        if (
          typeof el.closest === 'function' &&
          el.closest('[contenteditable="true"], [role="textbox"], [role="dialog"], [role="alertdialog"], [role="menu"]')
        ) {
          return true;
        }
        if (key === ' ') {
          if (
            tag === 'BUTTON' ||
            tag === 'A' ||
            tag === 'VIDEO' ||
            role === 'button' ||
            role === 'link' ||
            (typeof el.closest === 'function' && el.closest('button, a, video, .xenh-plikes-vplayer'))
          ) {
            return true;
          }
        }
        return false;
      };
      if (isEditableOrControl(active) || isEditableOrControl(tgt)) return;
      const vh = scroller.clientHeight || window.innerHeight || 720;
      const reduced = typeof prefersReducedMotion === 'function' && prefersReducedMotion();
      const behavior = reduced ? 'auto' : 'smooth';
      if (key === 'Home') {
        e.preventDefault();
        try {
          scroller.scrollTo({ top: 0, behavior });
        } catch (_) {
          scroller.scrollTop = 0;
        }
        return;
      }
      if (key === 'End') {
        e.preventDefault();
        const maxTop = Math.max(0, scroller.scrollHeight - vh);
        try {
          scroller.scrollTo({ top: maxTop, behavior });
        } catch (_) {
          scroller.scrollTop = maxTop;
        }
        return;
      }
      const delta =
        key === ' '
          ? (e.shiftKey ? -1 : 1) * Math.round(vh * 0.85)
          : key === 'PageDown'
            ? Math.round(vh * 0.9)
            : key === 'PageUp'
              ? -Math.round(vh * 0.9)
              : key === 'ArrowDown'
                ? 100
                : -100;
      e.preventDefault();
      try {
        scroller.scrollBy({
          top: delta,
          behavior: key === 'ArrowDown' || key === 'ArrowUp' ? 'auto' : behavior,
        });
      } catch (_) {
        scroller.scrollTop = Math.max(0, (scroller.scrollTop || 0) + delta);
      }
    };

    const attach = () => {
      const nextScroller = typeof getScroller === 'function' ? getScroller() : null;
      if (!nextScroller || !nextScroller.isConnected) return false;
      if (attached && scroller === nextScroller) {
        if (scroller.getAttribute('data-xenh-masonry-scroller') !== '1') {
          scroller.setAttribute('data-xenh-masonry-scroller', '1');
        }
        measureStageOffset();
        sidebarSticky.ensureConnected(scroller);
        return true;
      }
      if (attached) detach({ restoreWindowScroll: false });
      scroller = nextScroller;
      prevWindowScrollY = window.scrollY || 0;
      entryHref = location.href;
      scroller.setAttribute('data-xenh-masonry-scroller', '1');
      document.documentElement.classList.add('xenh-masonry-scroll-lock');
      attached = true;
      lastScrollTop = scroller.scrollTop || 0;
      lastScrollTs = performance.now();
      velocityPxPerMs = 0;
      measureStageOffset();
      sidebarSticky.ensureConnected(scroller);

      scroller.addEventListener('scroll', onScrollerScroll, { passive: true });
      window.addEventListener('resize', onWindowResize, { passive: true });
      window.addEventListener('keydown', onWindowKeyDown, false);
      if (typeof ResizeObserver === 'function') {
        const primaryCol = getPrimaryColumn();
        let lastScrollerW = Math.round(scroller.clientWidth || 0);
        let lastScrollerH = Math.round(scroller.clientHeight || 0);
        let lastPrimaryW = primaryCol && primaryCol !== scroller ? Math.round(primaryCol.clientWidth || 0) : 0;
        ro = new ResizeObserver((roEntries) => {
          if (!attached) return;
          let geometryChanged = false;
          let sidebarNeedsSync = false;
          for (let i = 0; i < roEntries.length; i++) {
            const target = roEntries[i].target;
            const rect = roEntries[i].contentRect;
            const w = Math.round(rect ? rect.width : target.clientWidth || 0);
            const h = Math.round(rect ? rect.height : target.clientHeight || 0);
            if (target === scroller) {
              if (Math.abs(w - lastScrollerW) >= 1 || Math.abs(h - lastScrollerH) >= 1) {
                lastScrollerW = w;
                lastScrollerH = h;
                geometryChanged = true;
              }
            } else if (target === primaryCol) {
              if (Math.abs(w - lastPrimaryW) >= 1) {
                lastPrimaryW = w;
                geometryChanged = true;
              } else {
                // Only content height grew (card measure or pagination append): keep fast-append intact.
                sidebarNeedsSync = true;
              }
            }
          }
          if (geometryChanged) {
            measureStageOffset();
            sidebarSticky.sync();
            if (typeof onResize === 'function') onResize(getSnapshot());
          } else if (sidebarNeedsSync) {
            sidebarSticky.sync();
          }
        });
        ro.observe(scroller);
        if (primaryCol && primaryCol !== scroller) ro.observe(primaryCol);
      }
      return true;
    };

    const detach = ({ restoreWindowScroll = true, preserveLock = false } = {}) => {
      if (!attached) return;
      attached = false;
      sidebarSticky.detach({ notifyNativeResize: !preserveLock });
      if (scroller) {
        scroller.removeEventListener('scroll', onScrollerScroll);
        if (!preserveLock) {
          try {
            scroller.scrollTop = 0;
            scroller.removeAttribute('data-xenh-masonry-scroller');
          } catch (_) {}
        }
      }
      window.removeEventListener('resize', onWindowResize);
      window.removeEventListener('keydown', onWindowKeyDown, false);
      if (ro) {
        try {
          ro.disconnect();
        } catch (_) {}
        ro = null;
      }
      if (!preserveLock) {
        document.documentElement.classList.remove('xenh-masonry-scroll-lock');
      }
      const savedY = prevWindowScrollY;
      const sameHref = location.href === entryHref;
      scroller = null;
      if (restoreWindowScroll && !preserveLock && sameHref && savedY > 0) {
        requestAnimationFrame(() => {
          try {
            window.scrollTo(0, savedY);
          } catch (_) {}
        });
      }
    };

    const setScrollTop = (absTop) => {
      if (!scroller || !scroller.isConnected) return 0;
      const prevSt = scroller.scrollTop || 0;
      const nextSt = Math.max(0, Math.round(Number(absTop) || 0));
      scroller.scrollTop = nextSt;
      const actual = scroller.scrollTop || 0;
      lastScrollTop = actual;
      velocityPxPerMs = 0;
      sidebarSticky.onProgrammaticScroll(actual - prevSt);
      return actual;
    };

    const setLocalScrollTop = (localTop) => {
      if (!scroller || !scroller.isConnected) return;
      measureStageOffset();
      const prevSt = scroller.scrollTop || 0;
      const nextSt = Math.max(0, Math.round(stageOffsetTop + localTop));
      scroller.scrollTop = nextSt;
      lastScrollTop = scroller.scrollTop;
      velocityPxPerMs = 0;
      sidebarSticky.onProgrammaticScroll(lastScrollTop - prevSt);
    };

    const ensureConnected = () => {
      if (!attached) return attach();
      if (!scroller || !scroller.isConnected) return attach();
      sidebarSticky.ensureConnected(scroller);
      return true;
    };

    const syncSidebar = (opts) => {
      if (!attached) return;
      sidebarSticky.sync(opts);
    };

    const notifyProgrammaticScroll = (delta) => {
      if (!attached || !scroller || !scroller.isConnected) return;
      lastScrollTop = scroller.scrollTop || 0;
      sidebarSticky.onProgrammaticScroll(delta);
    };

    return {
      attach,
      detach,
      ensureConnected,
      syncSidebar,
      notifyProgrammaticScroll,
      measureStageOffset,
      getSnapshot,
      setScrollTop,
      setLocalScrollTop,
      getScrollerEl: () => scroller,
      isAttached: () => attached,
    };
  }

  function normalizeLegacyTweetToMasonry(model, keyPrefix = 'likes') {
    if (!model || !model.tweetId) return null;
    const tweetId = String(model.tweetId);
    const key = `${keyPrefix}:${tweetId}`;
    const rawText = String(model.rawText || '');
    let cleanText = rawText;
    if (model.stripUrls && model.stripUrls.size > 0) {
      for (const u of model.stripUrls) cleanText = cleanText.split(u).join('');
    }
    cleanText = cleanText.trim();

    const entry = {
      key,
      sortIndex: tweetId,
      kind: 'tweet',
      tweetId,
      repostedBy: String(model.retweetedBy || ''),
      promoted: false,
      visibility: model.visibility || null,
    };

    const tweet = {
      id: tweetId,
      authorId: String(model.authorUid || ''),
      authorFollowing: typeof model.authorFollowing === 'boolean' ? model.authorFollowing : null,
      authorMuting: typeof model.authorMuting === 'boolean' ? model.authorMuting : null,
      authorProtected: Boolean(model.authorProtected),
      feedbackAction: model.feedbackAction || null,
      authorName: String(model.name || ''),
      authorHandle: String(model.screenName || ''),
      avatar: String(model.avatar || ''),
      verified: Boolean(model.verified),
      verifiedType: String(model.verifiedType || ''),
      createdAt: model.createdAt,
      inReplyToScreenName: String(model.inReplyToScreenName || ''),
      text: cleanText,
      displayTextLength: cleanText.length,
      rawText,
      entities: model.entities || {},
      stripUrls: model.stripUrls || new Set(),
      lang: model.lang || null,
      isTranslatable: typeof model.isTranslatable === 'boolean' ? model.isTranslatable : null,
      translation: model.translation || null,
      media: Array.isArray(model.media) ? model.media : [],
      quoted: model.quotedTweet
        ? (() => {
            const qRaw = String(model.quotedTweet.rawText || '');
            let qClean = qRaw;
            if (model.quotedTweet.stripUrls && model.quotedTweet.stripUrls.size > 0) {
              for (const u of model.quotedTweet.stripUrls) qClean = qClean.split(u).join('');
            }
            qClean = qClean.trim();
            return {
              id: String(model.quotedTweet.tweetId || ''),
              visibility: model.quotedTweet.visibility || null,
              authorName: String(model.quotedTweet.name || ''),
              authorHandle: String(model.quotedTweet.screenName || ''),
              avatar: String(model.quotedTweet.avatar || ''),
              verified: Boolean(model.quotedTweet.verified),
              verifiedType: String(model.quotedTweet.verifiedType || ''),
              createdAt: model.quotedTweet.createdAt,
              text: qClean,
              rawText: qRaw,
              entities: model.quotedTweet.entities || {},
              stripUrls: model.quotedTweet.stripUrls || new Set(),
              lang: model.quotedTweet.lang || null,
              isTranslatable:
                typeof model.quotedTweet.isTranslatable === 'boolean'
                  ? model.quotedTweet.isTranslatable
                  : null,
              translation: model.quotedTweet.translation || null,
              tweetPath: String(model.quotedTweet.tweetPath || ''),
              media: Array.isArray(model.quotedTweet.media) ? model.quotedTweet.media : [],
              poll: model.quotedTweet.poll || null,
              communityNote: model.quotedTweet.communityNote || null,
            };
          })()
        : null,
      poll: model.poll || null,
      communityNote: model.communityNote || null,
      card: model.card || null,
      isNoteTweet: Boolean(model.isNoteTweet),
      visibility: entry.visibility,
      tweetPath: String(model.tweetPath || `/i/web/status/${tweetId}`),
      replyCount: Number(model.replyCount) || 0,
      retweetCount: Number(model.retweetCount) || 0,
      quoteCount: Number(model.quoteCount) || 0,
      bookmarkCount: typeof model.bookmarkCount === 'number' ? model.bookmarkCount : null,
      viewsCount: Number(model.viewsCount) || 0,
    };

    const viewer = {
      id: tweetId,
      revision: model.viewerRevision || 0,
      favorited: typeof model.favorited === 'boolean' ? model.favorited : null,
      bookmarked: typeof model.bookmarked === 'boolean' ? model.bookmarked : null,
      retweeted: typeof model.retweeted === 'boolean' ? model.retweeted : null,
      favoriteCount: typeof model.favoriteCount === 'number' ? model.favoriteCount : null,
      retweetCount: typeof model.retweetCount === 'number' ? model.retweetCount : null,
      bookmarkCount: typeof model.bookmarkCount === 'number' ? model.bookmarkCount : null,
    };

    return { entry, tweet, viewer };
  }

  function findMasonryReplyButton(id) {
    if (!/^\d+$/.test(id) || hasNativeOverlayDialog()) return null;
    const matches = new Set();
    for (const article of document.querySelectorAll('main li[data-index] article, main [data-testid="cellInnerDiv"] article')) {
      if (article.closest('#xenh-masonry-host, #xenh-profile-likes-feed')) continue;
      const ids = new Set();
      for (const link of article.querySelectorAll('a[href*="/status/"]')) {
        if (link.closest('article') !== article || link.origin !== location.origin) continue;
        const quoteCard = link.parentElement && link.parentElement.closest('[role="link"]');
        if (quoteCard && quoteCard !== article && article.contains(quoteCard)) continue;
        const match = link.pathname.match(/^\/[^/]+\/status\/(\d+)\/?$/);
        if (match) ids.add(match[1]);
      }
      if (ids.size !== 1 || !ids.has(String(id))) continue;
      for (const icon of article.querySelectorAll('button[data-testid="reply"], button use[href="#icon-reply"]')) {
        const btn = icon.closest('button');
        if (btn && btn.closest('article') === article && !btn.disabled && btn.ariaDisabled !== 'true') {
          matches.add(btn);
        }
      }
    }
    return matches.size === 1 ? matches.values().next().value : null;
  }

  function createMasonryActions({ store, getSpaContext, getActionContext, onDismissTweet, onUndoDismissTweet, onPollConfirmed = null, onBeforeOverlay = null }) {
    const queue = createViewerQueue(store, sendViewerIntent);
    const inFlightFeedbackKeys = new Set();
    let activePopoverCleanup = null;
    let activePopoverAnchor = null;

    const closePopover = () => {
      const existing = document.getElementById('xenh-masonry-popover');
      if (existing) existing.remove();
      if (activePopoverAnchor) {
        try {
          activePopoverAnchor.setAttribute('aria-expanded', 'false');
        } catch (_) {}
        activePopoverAnchor = null;
      }
      if (typeof activePopoverCleanup === 'function') {
        try {
          activePopoverCleanup();
        } catch (_) {}
        activePopoverCleanup = null;
      }
    };

    const openPopover = (anchorBtn, items, { align = 'start' } = {}) => {
      const wasSame = activePopoverAnchor === anchorBtn && Boolean(document.getElementById('xenh-masonry-popover'));
      closePopover();
      if (wasSame || !anchorBtn || !Array.isArray(items) || items.length === 0) return;

      const theme = getThemePalette();
      const isXweb = isNewXWebFrontend();
      const menu = markMasonryOwn(document.createElement('div'));
      menu.id = 'xenh-masonry-popover';
      menu.setAttribute('role', 'menu');
      if (theme.mode === 'light') menu.classList.add('is-light');
      if (isXweb) menu.classList.add('is-xweb');
      const sampledBg = isXweb
        ? theme.mode === 'light'
          ? '#ffffff'
          : theme.mode === 'dim'
            ? 'rgb(21, 32, 43)'
            : 'rgb(20, 20, 20)'
        : (() => {
            try {
              const bg = getComputedStyle(document.body).backgroundColor || '';
              if (isNonTransparentBg(bg)) return bg;
            } catch (_) {}
            return theme.bg;
          })();
      menu.style.setProperty('--xenh-pop-bg', sampledBg);
      menu.style.setProperty('--xenh-border', theme.border);
      menu.style.setProperty('--xenh-text', isXweb && theme.mode !== 'light' ? 'rgb(255, 255, 255)' : theme.text);
      menu.style.setProperty('--xenh-hover', theme.hover);

      const iconSize = isXweb ? '20px' : '18px';
      for (const it of items) {
        if (!it) continue;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `xenh-mc-pop-item${it.active ? ' is-active' : ''}${it.danger ? ' is-danger' : ''}`;
        btn.setAttribute('role', 'menuitem');
        if (it.icon) btn.appendChild(createSvgIcon(it.icon, iconSize));
        const lbl = document.createElement('span');
        lbl.textContent = it.label;
        btn.appendChild(lbl);
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closePopover();
          if (typeof it.onSelect === 'function') {
            try {
              const ret = it.onSelect();
              if (ret && typeof ret.catch === 'function') {
                ret.catch(() => {
                  try {
                    showToast(t('masonry_action_fail'));
                  } catch (_) {}
                });
              }
            } catch (_) {
              try {
                showToast(t('masonry_action_fail'));
              } catch (__) {}
            }
          }
        });
        menu.appendChild(btn);
      }

      menu.style.visibility = 'hidden';
      (anchorBtn.closest('#xenh-masonry-lightbox') || document.body).appendChild(menu);
      const rect = anchorBtn.getBoundingClientRect();
      const mw = menu.offsetWidth || 200;
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 720;
      const mh = Math.min(menu.offsetHeight || 90, Math.max(120, vh - 16));
      let left = align === 'end' ? rect.right - mw : rect.left;
      if (left + mw > vw - 8) left = Math.max(8, rect.right - mw);
      if (left < 8) left = 8;
      const gap = isXweb ? 4 : 6;
      let top = rect.bottom + gap;
      if (top + mh > vh - 8) {
        if (rect.top - mh - gap >= 8) {
          top = rect.top - mh - gap;
        } else {
          top = Math.max(8, vh - mh - 8);
        }
      }
      menu.style.left = `${Math.round(left)}px`;
      menu.style.top = `${Math.round(top)}px`;
      menu.style.visibility = 'visible';

      anchorBtn.setAttribute('aria-expanded', 'true');
      activePopoverAnchor = anchorBtn;
      const menuButtons = [...menu.querySelectorAll('[role=menuitem]')];
      menuButtons[0]?.focus({ preventScroll: true });

      const onOutside = (ev) => {
        if (menu.contains(ev.target) || anchorBtn.contains(ev.target)) return;
        closePopover();
      };
      const onKey = (ev) => {
        if (!['Escape', 'ArrowDown', 'ArrowUp', 'Tab'].includes(ev.key)) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (ev.key === 'Escape' || ev.key === 'Tab') {
          closePopover();
          anchorBtn.focus({ preventScroll: true });
        } else {
          const i = menuButtons.indexOf(document.activeElement);
          menuButtons[(i + menuButtons.length + (ev.key === 'ArrowDown' ? 1 : -1)) % menuButtons.length]?.focus();
        }
      };
      const onCloseEvt = () => closePopover();
      const scroller = document.querySelector('[data-xenh-masonry-scroller="1"]') || resolveMasonryScrollerEl();
      const lbSide = anchorBtn.closest('.xenh-mlb-side');
      document.addEventListener('pointerdown', onOutside, true);
      window.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', onCloseEvt);
      scroller?.addEventListener('scroll', onCloseEvt, { passive: true });
      lbSide?.addEventListener('scroll', onCloseEvt, { passive: true });
      activePopoverCleanup = () => {
        document.removeEventListener('pointerdown', onOutside, true);
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('resize', onCloseEvt);
        scroller?.removeEventListener('scroll', onCloseEvt);
        lbSide?.removeEventListener('scroll', onCloseEvt);
      };
    };

    const toggleRetweet = id => queue.toggle(id, 'retweeted');
    const toggleLike = id => queue.toggle(id, 'favorited');
    const toggleBookmark = id => queue.toggle(id, 'bookmarked');

    const buildDownloadBundle = (tweet, singleMediaIdx = -1) => {
      if (!canShowTweet(tweet)) return null;
      if (!tweet || !Array.isArray(tweet.media) || tweet.media.length === 0) return null;
      const allItems = [];
      let matchedSingle = null;
      for (let mi = 0; mi < tweet.media.length; mi++) {
        const m = tweet.media[mi];
        if (!m || !m.origUrl) continue;
        const item = {
          url: m.origUrl,
          ext: m.ext || (m.type === 'photo' ? 'jpg' : 'mp4'),
          kind: m.type === 'photo' ? 'photo' : m.type === 'animated_gif' ? 'gif' : 'video',
          slotIndex: allItems.length + 1,
          origMediaIndex: mi,
          width: m.width || 0,
          height: m.height || 0,
        };
        allItems.push(item);
        if (mi === singleMediaIdx) matchedSingle = item;
      }
      if (allItems.length === 0) return null;
      const items = matchedSingle ? [matchedSingle] : allItems;
      return {
        items,
        allItems,
        totalCount: allItems.length,
        currentIndex: matchedSingle ? matchedSingle.slotIndex : 0,
        tweetUrl: `https://x.com${tweet.tweetPath}`,
        info: {
          screenName: tweet.authorHandle,
          name: tweet.authorName,
          tweetId: tweet.id,
          createdAt: tweet.createdAt,
          text: tweet.rawText,
        },
      };
    };

    const navigateSpa = (targetPath, options = null) => {
      if (!targetPath) return;
      const ctx = typeof getSpaContext === 'function' ? getSpaContext() : null;
      if (ctx && typeof ctx.onNavigate === 'function') {
        ctx.onNavigate(targetPath, options);
        return;
      }
      navigateProfileMediaSpa(
        targetPath,
        ctx ? ctx.tablist : null,
        ctx ? ctx.anchorLink : null,
        ctx ? ctx.handle : '',
        options && typeof options === 'object' ? { lockScroll: false, ...options } : { lockScroll: false }
      );
    };

    let replyTimer = 0;
    let replyPollTimer = 0;
    const cancelReply = () => {
      clearTimeout(replyTimer);
      clearInterval(replyPollTimer);
      replyTimer = 0;
      replyPollTimer = 0;
    };
    const openReplyFallback = (tweet) => {
      const tid = String((tweet && tweet.id) || '');
      if (!/^\d+$/.test(tid)) {
        if (tweet && tweet.tweetPath) {
          navigateSpa(tweet.tweetPath);
          return true;
        }
        return false;
      }
      if (isNewXWebFrontend()) {
        navigateSpa(`/compose/post?in_reply_to=${encodeURIComponent(tid)}`);
      } else {
        navigateSpa(`/intent/tweet?in_reply_to=${encodeURIComponent(tid)}`);
      }
      return true;
    };
    const quote = (tweet, { navigate = navigateSpa } = {}) => {
      if (!tweet) return false;
      if (typeof onBeforeOverlay === 'function') {
        try {
          onBeforeOverlay();
        } catch (_) {}
      }
      const tid = String(tweet.id || '');
      if (isNewXWebFrontend() && /^\d+$/.test(tid)) {
        navigate(`/compose/post?quote_tweet_id=${encodeURIComponent(tid)}`);
        return true;
      }
      if (tweet.tweetPath) {
        const cleanUrl = `https://x.com${tweet.tweetPath}`;
        navigate(`/intent/tweet?url=${encodeURIComponent(cleanUrl)}`);
        return true;
      }
      return false;
    };
    const reply = (tweet) => {
      cancelReply();
      if (!tweet) return;
      if (typeof onBeforeOverlay === 'function') {
        try {
          onBeforeOverlay();
        } catch (_) {}
      }
      const btn = findMasonryReplyButton(tweet.id);
      if (!btn) {
        if (openReplyFallback(tweet)) return;
        showToast(t('masonry_reply_open_fail'));
        return;
      }
      const url = location.href;
      const replyAccountUid = typeof store.getAccountUid === 'function' ? String(store.getAccountUid() || '') : '';
      replyPollTimer = setInterval(() => {
        if (hasNativeOverlayDialog() || location.href !== url) {
          cancelReply();
        }
      }, 60);
      replyTimer = setTimeout(() => {
        cancelReply();
        if (
          location.href === url &&
          Boolean(store.getTweet(tweet.id)) &&
          (!replyAccountUid || typeof store.getAccountUid !== 'function' || store.getAccountUid() === replyAccountUid) &&
          !hasNativeOverlayDialog()
        ) {
          if (openReplyFallback(tweet)) return;
          showToast(t('masonry_reply_open_fail'));
        }
      }, 1400);
      btn.click();
    };

    const userRelationOverrides = new Map(); // `${accountUid}|${authorId}` -> { following?, muting? }
    const clearUserRelationOverrides = () => userRelationOverrides.clear();
    const getRelKey = (authorId) => `${getLoggedInUserId() || ''}|${String(authorId || '')}`;
    const getAuthorRelationState = (targetTweet) => {
      const aid = String((targetTweet && targetTweet.authorId) || '');
      const ov = aid ? userRelationOverrides.get(getRelKey(aid)) : null;
      const following =
        ov && typeof ov.following === 'boolean'
          ? ov.following
          : typeof targetTweet?.authorFollowing === 'boolean'
            ? targetTweet.authorFollowing
            : false;
      const muting =
        ov && typeof ov.muting === 'boolean'
          ? ov.muting
          : typeof targetTweet?.authorMuting === 'boolean'
            ? targetTweet.authorMuting
            : false;
      return { following, muting };
    };
    const setAuthorRelationOverride = (authorId, patch) => {
      const aid = String(authorId || '');
      if (!aid || !patch) return;
      const k = getRelKey(aid);
      const cur = userRelationOverrides.get(k) || {};
      userRelationOverrides.set(k, { ...cur, ...patch });
    };
    const callMuteUserApi = async (action, userId, expectedAccountUid = '', expectedAccountGenOverride) => {
      const ownerUid = String(expectedAccountUid || getLoggedInUserId() || '');
      const expectedAccountGen =
        typeof expectedAccountGenOverride === 'number'
          ? expectedAccountGenOverride
          : typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
            ? state.accountSwitchGeneration
            : 0;
      if (!ownerUid || !isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
        return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
      }
      const endpoint =
        action === 'destroy'
          ? `${location.origin}/i/api/1.1/mutes/users/destroy.json`
          : `${location.origin}/i/api/1.1/mutes/users/create.json`;
      const r = await xApi(endpoint, {
        method: 'POST',
        contentType: 'application/x-www-form-urlencoded',
        body: `user_id=${encodeURIComponent(String(userId))}`,
        expectedAccountUid: ownerUid,
        expectedAccountGen,
      });
      if (r.accountMismatch) return { ok: false, accountMismatch: true, error: r.error };
      return { ok: Boolean(r.ok), status: r.status, error: r.error || '' };
    };
    const callTimelineFeedbackApi = async (
      fbAction,
      { undo = false, expectedAccountUid = '', expectedAccountGen: expectedAccountGenOverride } = {}
    ) => {
      if (!fbAction) return { ok: false };
      const ownerUid = String(expectedAccountUid || getLoggedInUserId() || '');
      const expectedAccountGen =
        typeof expectedAccountGenOverride === 'number'
          ? expectedAccountGenOverride
          : typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
            ? state.accountSwitchGeneration
            : 0;
      if (!ownerUid || !isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
        return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
      }
      const encodedReq = String(fbAction.encodedFeedbackRequest || '').trim();
      const rawUrl = String(fbAction.feedbackUrl || '').trim();

      if (encodedReq && isNewXWebFrontend()) {
        if (!isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
          return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
        }
        const env = findLiveRelayEnvForAction();
        if (env) {
          const runFbMut = async (qid) =>
            executeXwebRelayMutation(
              env,
              { id: qid, name: 'feedbackContextApplyMutation', operationKind: 'mutation', metadata: {}, text: null },
              { encodedFeedbackRequest: encodedReq, undo: Boolean(undo) },
              15_000,
              { expectedAccountUid: ownerUid, expectedAccountGen }
            );
          const fbMeta = state.likesQueryMeta?.feedbackContextApplyMutation;
          let qid = (fbMeta && fbMeta.isXweb && fbMeta.queryId) || '_RwW3rlRHIrKcaLlyDQJTw';
          let res = await runFbMut(qid);
          if (!res.ok && res.status === 404) {
            if (state.likesQueryMeta?.feedbackContextApplyMutation?.isXweb) {
              delete state.likesQueryMeta.feedbackContextApplyMutation;
            }
            const healed = await scanXWebScriptsForQueryIds(['feedbackContextApplyMutation'], true);
            if (!isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
              return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
            }
            if (healed && healed.feedbackContextApplyMutation && healed.feedbackContextApplyMutation !== qid) {
              qid = healed.feedbackContextApplyMutation;
              res = await runFbMut(qid);
            }
          }
          if (!isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
            return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
          }
          if (res.accountMismatch) {
            return { ok: false, accountMismatch: true, error: res.error || t('err_acct_switched') };
          }
          if (res.ok && !hasGraphqlErrors(res.data)) return { ok: true, transport: 'graphql' };
          if (res.dispatched && res.status !== 404) {
            return { ok: false, status: res.status, error: res.error || '' };
          }
        }
      }

      if (!isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
        return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
      }
      if (!rawUrl) return { ok: false };
      const isXweb = isNewXWebFrontend();
      let endpoint = '';
      if (/^https?:\/\//i.test(rawUrl)) {
        endpoint = rawUrl;
      } else if (isXweb && !rawUrl.startsWith('/i/api/')) {
        endpoint = `https://api.x.com${rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`}`;
      } else {
        endpoint = `${location.origin}${rawUrl.startsWith('/i/api/') ? rawUrl : `/i/api${rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`}`}`;
      }
      const params = new URLSearchParams();
      if (fbAction.feedbackMetadata) params.set('feedback_metadata', String(fbAction.feedbackMetadata));
      if (fbAction.feedbackType) params.set('feedback_type', String(fbAction.feedbackType));
      params.set('undo', String(Boolean(undo)));
      const r = await xApi(endpoint, {
        method: 'POST',
        contentType: 'application/x-www-form-urlencoded;charset=UTF-8',
        body: params.toString(),
        expectedAccountUid: ownerUid,
        expectedAccountGen,
      });
      if (r.accountMismatch) return { ok: false, accountMismatch: true, error: r.error };
      const bizErr =
        r.data && typeof r.data === 'object'
          ? r.data.error || (Array.isArray(r.data.errors) && r.data.errors.length > 0 ? r.data.errors[0]?.message || 'API error' : '')
          : '';
      if (!r.ok || bizErr) {
        return { ok: false, status: r.status, error: String(bizErr || r.error || '') };
      }
      return { ok: true, status: r.status, transport: 'rest' };
    };
    const callDeleteTweetApi = async (tweetId, expectedAccountUid = '', expectedAccountGenOverride) => {
      const id = String(tweetId || '');
      const ownerUid = String(expectedAccountUid || getLoggedInUserId() || '');
      const expectedAccountGen =
        typeof expectedAccountGenOverride === 'number'
          ? expectedAccountGenOverride
          : typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
            ? state.accountSwitchGeneration
            : 0;
      if (!/^\d+$/.test(id)) return { ok: false };
      if (!ownerUid || !isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
        return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
      }
      if (isNewXWebFrontend()) {
        const env = findLiveRelayEnvForAction();
        if (env) {
          const runDel = async (qid) =>
            executeXwebRelayMutation(
              env,
              { id: qid, name: 'deleteTweetMutation', operationKind: 'mutation', metadata: {}, text: null },
              { tweetId: id },
              15_000,
              { expectedAccountUid: ownerUid, expectedAccountGen }
            );
          const delMeta = state.likesQueryMeta?.deleteTweetMutation;
          let qid = (delMeta && delMeta.isXweb && delMeta.queryId) || '6DqoQrCrai4VWFRVzm9pDg';
          let res = await runDel(qid);
          if (!res.ok && res.status === 404) {
            if (state.likesQueryMeta?.deleteTweetMutation?.isXweb) {
              delete state.likesQueryMeta.deleteTweetMutation;
            }
            const healed = await scanXWebScriptsForQueryIds(['deleteTweetMutation'], true);
            if (!isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
              return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
            }
            if (healed && healed.deleteTweetMutation && healed.deleteTweetMutation !== qid) {
              qid = healed.deleteTweetMutation;
              res = await runDel(qid);
            }
          }
          if (!isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
            return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
          }
          if (res.accountMismatch) {
            return { ok: false, accountMismatch: true, error: res.error || t('err_acct_switched') };
          }
          if (res.ok && !hasGraphqlErrors(res.data)) return { ok: true };
          if (res.dispatched && res.status !== 404) return { ok: false, status: res.status, error: res.error || '' };
        }
      }
      if (!isWriteAccountStillActive(ownerUid, expectedAccountGen)) {
        return { ok: false, accountMismatch: true, error: t('err_acct_switched') };
      }
      const r = await xApi(`${location.origin}/i/api/1.1/statuses/destroy/${encodeURIComponent(id)}.json`, {
        method: 'POST',
        contentType: 'application/x-www-form-urlencoded',
        body: `id=${encodeURIComponent(id)}`,
        expectedAccountUid: ownerUid,
        expectedAccountGen,
      });
      if (r.accountMismatch) return { ok: false, accountMismatch: true, error: r.error };
      return { ok: Boolean(r.ok), status: r.status, error: r.error || '' };
    };
    const buildMoreMenuItems = (targetTweet, { navigate = navigateSpa, extraItems = [], accountUid: boundAccountUid = '', accountGen: boundAccountGen } = {}) => {
      if (!targetTweet) return [];
      const items = [];
      const isXweb = isNewXWebFrontend();
      const storeUid = store && typeof store.getAccountUid === 'function' ? String(store.getAccountUid() || '') : '';
      const menuAccountUid = String(boundAccountUid || storeUid || getLoggedInUserId() || '');
      const menuAccountGen =
        typeof boundAccountGen === 'number'
          ? boundAccountGen
          : typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
            ? state.accountSwitchGeneration
            : 0;
      const assertMenuAccount = () => {
        const curStoreUid = store && typeof store.getAccountUid === 'function' ? String(store.getAccountUid() || '') : '';
        if (
          !menuAccountUid ||
          !isWriteAccountStillActive(menuAccountUid, menuAccountGen) ||
          (curStoreUid && curStoreUid !== menuAccountUid)
        ) {
          showToast(t('err_acct_switched'));
          return false;
        }
        return true;
      };
      const myUid = menuAccountUid || getLoggedInUserId();
      const myHandle = getLoggedInHandle();
      const isSelf =
        (myUid && targetTweet.authorId && targetTweet.authorId === myUid) ||
        (myHandle &&
          targetTweet.authorHandle &&
          targetTweet.authorHandle.toLowerCase() === myHandle);
      const cleanUrl = `https://x.com${targetTweet.tweetPath}`;
      const icoFollow = isXweb ? ICONS.xwebUserFollow : ICONS.userFollow;
      const icoUnfollow = isXweb ? ICONS.xwebUserUnfollow : ICONS.userUnfollow;
      const icoLists = isXweb ? ICONS.xwebLists : ICONS.lists;
      const icoMute = isXweb ? ICONS.xwebMuteUser : ICONS.muteUser;
      const icoBlock = isXweb ? ICONS.xwebBlock : ICONS.block;

      if (isSelf) {
        items.push({
          icon: ICONS.deleteTrash,
          label: t('masonry_delete_post'),
          danger: !isXweb,
          onSelect: () => {
            if (!assertMenuAccount()) return;
            const rawCtx =
              typeof getActionContext === 'function'
                ? getActionContext(targetTweet.id)
                : { accountUid: menuAccountUid, feedKey: '', tweetId: targetTweet.id };
            const actCtx = { ...rawCtx, accountUid: menuAccountUid, accountGen: menuAccountGen };
            openConfirmDialog({
              title: t('masonry_delete_confirm_title'),
              message: t('masonry_delete_confirm_msg'),
              confirmText: t('masonry_delete_post'),
              onConfirm: async () => {
                if (!assertMenuAccount()) return;
                const delKey = `del:${actCtx.accountUid || ''}:${targetTweet.id}`;
                if (inFlightFeedbackKeys.has(delKey)) return;
                inFlightFeedbackKeys.add(delKey);
                try {
                  const res = await callDeleteTweetApi(targetTweet.id, actCtx.accountUid, actCtx.accountGen);
                  if (res && res.ok) {
                    if (!isWriteAccountStillActive(actCtx.accountUid, actCtx.accountGen)) return;
                    try {
                      if (typeof onDismissTweet === 'function') {
                        onDismissTweet({ ...actCtx, tweetId: targetTweet.id, actionKind: 'delete' });
                      }
                    } catch (_) {}
                    showToast(t('masonry_deleted_toast'));
                  } else if (res && res.error) {
                    showToast(res.error);
                  } else {
                    showToast(t('masonry_action_fail'));
                  }
                } finally {
                  inFlightFeedbackKeys.delete(delKey);
                }
              },
            });
          },
        });
        if (targetTweet.authorId) {
          items.push({
            icon: icoLists,
            label: t('masonry_lists_add_remove'),
            onSelect: () => navigate(`/i/lists/add_member?user_id=${encodeURIComponent(targetTweet.authorId)}`),
          });
        }
        items.push({
          icon: ICONS.postActivity,
          label: t('masonry_view_activity'),
          onSelect: () => navigate(`${targetTweet.tweetPath}/quotes`),
        });
        if (!targetTweet.authorProtected) {
          items.push({
            icon: ICONS.embedPost,
            label: t('masonry_embed_post'),
            onSelect: () => {
              const embedUrl = `https://publish.twitter.com/?url=${encodeURIComponent(cleanUrl)}`;
              if (isSafeHttpUrl(embedUrl)) window.open(embedUrl, '_blank', 'noopener,noreferrer');
            },
          });
        }
        items.push({
          icon: ICONS.postActivity,
          label: t('masonry_view_analytics'),
          onSelect: () => navigate(`${targetTweet.tweetPath}/analytics`),
        });
        if (/^\d+$/.test(String(targetTweet.id || ''))) {
          items.push({
            icon: ICONS.communityNote,
            label: t('masonry_request_cn'),
            onSelect: () => navigate(`/i/communitynotes/noterequest/${encodeURIComponent(targetTweet.id)}`),
          });
        }
      } else {
        if (
          targetTweet.feedbackAction &&
          (targetTweet.feedbackAction.feedbackUrl || targetTweet.feedbackAction.encodedFeedbackRequest)
        ) {
          const fb = targetTweet.feedbackAction;
          items.push({
            icon: ICONS.notInterested,
            label: fb.prompt || t('masonry_not_interested'),
            onSelect: async () => {
              if (!assertMenuAccount()) return;
              const rawCtx =
                typeof getActionContext === 'function'
                  ? getActionContext(targetTweet.id)
                  : { accountUid: menuAccountUid, feedKey: '', tweetId: targetTweet.id };
              const actCtx = { ...rawCtx, accountUid: menuAccountUid, accountGen: menuAccountGen };
              const dedupeKey = `fb:${actCtx.accountUid || ''}:${actCtx.feedKey || ''}:${targetTweet.id}`;
              if (inFlightFeedbackKeys.has(dedupeKey)) return;
              inFlightFeedbackKeys.add(dedupeKey);
              try {
                const res = await callTimelineFeedbackApi(fb, {
                  undo: false,
                  expectedAccountUid: actCtx.accountUid,
                  expectedAccountGen: actCtx.accountGen,
                });
                if (res && res.ok) {
                  if (!isWriteAccountStillActive(actCtx.accountUid, actCtx.accountGen)) return;
                  let undoSnap = null;
                  try {
                    if (typeof onDismissTweet === 'function') {
                      undoSnap = onDismissTweet({ ...actCtx, tweetId: targetTweet.id, actionKind: 'feedback' });
                    }
                  } catch (_) {}
                  const canUndo = Boolean(
                    fb.hasUndoAction &&
                      res.transport === 'rest' &&
                      undoSnap &&
                      typeof onUndoDismissTweet === 'function'
                  );
                  const toastMsg = fb.confirmation || t('masonry_not_interested_toast');
                  if (canUndo) {
                    showToast(toastMsg, t('masonry_undo'), async () => {
                      if (!assertMenuAccount()) return;
                      const undoKey = `undo:${dedupeKey}`;
                      if (inFlightFeedbackKeys.has(undoKey)) return;
                      inFlightFeedbackKeys.add(undoKey);
                      try {
                        const undoRes = await callTimelineFeedbackApi(fb, {
                          undo: true,
                          expectedAccountUid: actCtx.accountUid,
                          expectedAccountGen: actCtx.accountGen,
                        });
                        if (undoRes && undoRes.ok) {
                          if (!isWriteAccountStillActive(actCtx.accountUid, actCtx.accountGen)) return;
                          try {
                            onUndoDismissTweet(undoSnap);
                          } catch (_) {}
                          showToast(t('masonry_undo_done'));
                        } else {
                          showToast((undoRes && undoRes.error) || t('masonry_undo_fail'));
                        }
                      } finally {
                        inFlightFeedbackKeys.delete(undoKey);
                      }
                    });
                  } else {
                    showToast(toastMsg);
                  }
                } else if (res && res.error) {
                  showToast(res.error);
                } else {
                  showToast(t('masonry_action_fail'));
                }
              } finally {
                inFlightFeedbackKeys.delete(dedupeKey);
              }
            },
          });
        }
        if (targetTweet.authorId) {
          const hLbl = targetTweet.authorHandle
            ? `@${targetTweet.authorHandle}`
            : targetTweet.authorName || targetTweet.authorId;
          const rel = getAuthorRelationState(targetTweet);
          items.push({
            icon: rel.following ? icoUnfollow : icoFollow,
            label: rel.following
              ? t('masonry_unfollow_user', { handle: hLbl })
              : t('masonry_follow_user', { handle: hLbl }),
            onSelect: async () => {
              if (!assertMenuAccount()) return;
              const cur = getAuthorRelationState(targetTweet);
              const action = cur.following ? 'destroy' : 'create';
              const res = await callFollowApi(action, targetTweet.authorId, {
                screenName: targetTweet.authorHandle || '',
                name: targetTweet.authorName || '',
                expectedAccountUid: menuAccountUid,
                expectedAccountGen: menuAccountGen,
              });
              if (res && res.ok) {
                if (!isWriteAccountStillActive(menuAccountUid, menuAccountGen)) return;
                const nextVal = action === 'create';
                setAuthorRelationOverride(targetTweet.authorId, { following: nextVal });
                targetTweet.authorFollowing = nextVal;
                showToast(
                  nextVal
                    ? t('masonry_followed_toast', { handle: hLbl })
                    : t('masonry_unfollowed_toast', { handle: hLbl })
                );
              } else if (res && res.error) {
                showToast(res.error);
              } else {
                showToast(t('masonry_action_fail'));
              }
            },
          });
          items.push({
            icon: icoLists,
            label: t('masonry_lists_add_remove'),
            onSelect: () => navigate(`/i/lists/add_member?user_id=${encodeURIComponent(targetTweet.authorId)}`),
          });
          items.push({
            icon: icoMute,
            label: rel.muting
              ? t('masonry_unmute_user', { handle: hLbl })
              : t('masonry_mute_user', { handle: hLbl }),
            onSelect: async () => {
              if (!assertMenuAccount()) return;
              const cur = getAuthorRelationState(targetTweet);
              const action = cur.muting ? 'destroy' : 'create';
              const res = await callMuteUserApi(action, targetTweet.authorId, menuAccountUid, menuAccountGen);
              if (res && res.ok) {
                if (!isWriteAccountStillActive(menuAccountUid, menuAccountGen)) return;
                const nextVal = action === 'create';
                setAuthorRelationOverride(targetTweet.authorId, { muting: nextVal });
                targetTweet.authorMuting = nextVal;
                if (typeof onDismissTweet === 'function') {
                  try {
                    const rawCtx =
                      typeof getActionContext === 'function'
                        ? getActionContext(targetTweet.id)
                        : { accountUid: menuAccountUid, feedKey: '', tweetId: targetTweet.id };
                    onDismissTweet({
                      ...rawCtx,
                      accountUid: menuAccountUid,
                      accountGen: menuAccountGen,
                      tweetId: targetTweet.id,
                      authorId: targetTweet.authorId,
                      authorHandle: targetTweet.authorHandle || '',
                      actionKind: nextVal ? 'mute' : 'unmute',
                    });
                  } catch (_) {}
                }
                showToast(
                  nextVal
                    ? t('masonry_muted_toast', { handle: hLbl })
                    : t('masonry_unmuted_toast', { handle: hLbl })
                );
              } else if (res && res.error) {
                showToast(res.error);
              } else {
                showToast(t('masonry_action_fail'));
              }
            },
          });
          const blockInfo = {
            userId: targetTweet.authorId,
            screenName: targetTweet.authorHandle,
            name: targetTweet.authorName,
            accountUid: menuAccountUid,
            accountGen: menuAccountGen,
          };
          const alreadyBlocked = isUserBlockedNow(blockInfo);
          items.push({
            icon: icoBlock,
            label: alreadyBlocked
              ? t('masonry_unblock_user', { handle: hLbl })
              : t('masonry_block_user', { handle: hLbl }),
            onSelect: async () => {
              if (!assertMenuAccount()) return;
              if (isUserBlockedNow(blockInfo)) {
                await executeUnblockUser(blockInfo);
              } else {
                await executeBlockUser(blockInfo, 'manual');
              }
            },
          });
        }
        items.push({
          icon: ICONS.postActivity,
          label: t('masonry_view_activity'),
          onSelect: () => navigate(`${targetTweet.tweetPath}/quotes`),
        });
        if (!targetTweet.authorProtected) {
          items.push({
            icon: ICONS.embedPost,
            label: t('masonry_embed_post'),
            onSelect: () => {
              const embedUrl = `https://publish.twitter.com/?url=${encodeURIComponent(cleanUrl)}`;
              if (isSafeHttpUrl(embedUrl)) window.open(embedUrl, '_blank', 'noopener,noreferrer');
            },
          });
        }
        if (/^\d+$/.test(String(targetTweet.id || ''))) {
          items.push({
            icon: ICONS.reportPost,
            label: t('masonry_report_post'),
            onSelect: () => {
              const flowId =
                typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                  ? crypto.randomUUID()
                  : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
              const variant = JSON.stringify({
                client_app_id: '3033300',
                client_location: 'home',
                client_referer: location.pathname || '/home',
                is_media: Boolean(targetTweet.media && targetTweet.media.length > 0),
                is_promoted: false,
                report_flow_id: flowId,
                reported_tweet_id: String(targetTweet.id || ''),
                reported_user_id: String(targetTweet.authorId || ''),
                source: 'reporttweet',
              });
              navigate('/i/safety/report_story_start', {
                state: { input: { requested_variant: variant } },
              });
            },
          });
          items.push({
            icon: ICONS.communityNote,
            label: t('masonry_request_cn'),
            onSelect: () => navigate(`/i/communitynotes/noterequest/${encodeURIComponent(targetTweet.id)}`),
          });
        }
      }
      if (Array.isArray(extraItems) && extraItems.length > 0) {
        for (const ex of extraItems) {
          if (ex) items.push(ex);
        }
      }
      return items;
    };

    const buildShareMenuItems = (targetTweet, { navigate = navigateSpa, mediaIndex = -1 } = {}) => {
      if (!targetTweet) return [];
      const isXweb = isNewXWebFrontend();
      const cleanUrl = `https://x.com${targetTweet.tweetPath}`;
      const items = [];
      const copyItem = {
        icon: isXweb ? ICONS.xwebLink : ICONS.link,
        label: t('copy_link'),
        onSelect: () => copyTweetLink(targetTweet),
      };
      const dmItem = /^\d+$/.test(String(targetTweet.id || ''))
        ? {
            icon: isXweb ? X_CHAT_BUBBLE_ICON : X_ENVELOPE_ICON,
            label: isXweb ? t('masonry_share_via_chat') : t('masonry_share_via_dm'),
            onSelect: () => navigate(`/messages/compose?tweet_id=${encodeURIComponent(targetTweet.id)}`),
          }
        : null;

      if (isXweb) {
        if (dmItem) items.push(dmItem);
        items.push(copyItem);
      } else {
        items.push(copyItem);
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          items.push({
            icon: ICONS.share,
            label: t('likes_share_via'),
            onSelect: () => {
              try {
                const p = navigator.share({ url: cleanUrl });
                if (p && typeof p.catch === 'function') p.catch(() => {});
              } catch (_) {}
            },
          });
        }
        if (dmItem) items.push(dmItem);
      }

      if (canShowTweet(targetTweet) && Array.isArray(targetTweet.media) && targetTweet.media.length > 0) {
        const mediaList = targetTweet.media;
        const preferred =
          mediaIndex >= 0 && mediaIndex < mediaList.length ? mediaList[mediaIndex] : null;
        let selectedType = '';
        let selectedIdx = -1;
        if (preferred && (preferred.type === 'video' || preferred.type === 'photo')) {
          selectedType = preferred.type;
          selectedIdx = mediaIndex;
        } else {
          const videoIdx = mediaList.findIndex((m) => m && m.type === 'video');
          if (videoIdx >= 0) {
            selectedType = 'video';
            selectedIdx = videoIdx;
          } else {
            const photoIdx = mediaList.findIndex((m) => m && m.type === 'photo');
            if (photoIdx >= 0) {
              selectedType = 'photo';
              selectedIdx = photoIdx;
            }
          }
        }

        if (selectedType === 'video' && selectedIdx >= 0) {
          const mediaUrl = `${cleanUrl}/video/${selectedIdx + 1}`;
          items.push({
            icon: ICONS.xwebEditPlus,
            label: t('masonry_post_video'),
            onSelect: () => navigate(`/compose/post?${new URLSearchParams({ media_url: mediaUrl }).toString()}`),
          });
          const dlBundle = buildDownloadBundle(targetTweet, selectedIdx);
          if (dlBundle) {
            items.push({
              icon: isXweb ? ICONS.xwebDownload : ICONS.download,
              label: t('masonry_download_video'),
              onSelect: () => runMediaDownload(null, dlBundle, '16.5px'),
            });
          }
        } else if (selectedType === 'photo' && selectedIdx >= 0) {
          const mediaUrl = `${cleanUrl}/photo/${selectedIdx + 1}`;
          items.push({
            icon: ICONS.xwebEditPlus,
            label: t('masonry_post_photo'),
            onSelect: () => navigate(`/compose/post?${new URLSearchParams({ media_url: mediaUrl }).toString()}`),
          });
        }
      }
      return items;
    };

    const copyTweetLink = async (tweet) => {
      if (!tweet) return false;
      const ok = await copyText(`https://x.com${tweet.tweetPath}`);
      showToast(ok ? t('copied_tweet_link') : t('copy_perm_fail'));
      return ok;
    };

    const inFlightPollVotes = new Set();
    const pollUpdateListeners = new Map(); // tweetId -> Set<() => void>
    const subscribePollUpdate = (tweetId, fn) => {
      const tid = String(tweetId || '');
      if (!tid || typeof fn !== 'function') return () => {};
      let set = pollUpdateListeners.get(tid);
      if (!set) {
        set = new Set();
        pollUpdateListeners.set(tid, set);
      }
      set.add(fn);
      return () => {
        const cur = pollUpdateListeners.get(tid);
        if (!cur) return;
        cur.delete(fn);
        if (cur.size === 0) pollUpdateListeners.delete(tid);
      };
    };
    const notifyPollUpdated = (tweetId) => {
      const set = pollUpdateListeners.get(String(tweetId || ''));
      if (!set || set.size === 0) return;
      for (const fn of Array.from(set)) {
        try {
          fn();
        } catch (_) {}
      }
    };
    const votePoll = async (targetTweet, choiceIndex, { expectedAccountUid = '', expectedAccountGen = null } = {}) => {
      const tweetId = String((targetTweet && targetTweet.id) || '');
      const resolveLiveTweet = () =>
        (tweetId && typeof store?.getTweet === 'function' ? store.getTweet(tweetId) : null) || targetTweet;
      const initialLive = resolveLiveTweet();
      const callerCardUri = String(targetTweet?.poll?.cardUri || '');
      const liveCardUri = String(initialLive?.poll?.cardUri || '');
      if (callerCardUri && liveCardUri && callerCardUri !== liveCardUri) {
        return { ok: false };
      }
      const poll = (initialLive && initialLive.poll) || (targetTweet && targetTweet.poll);
      const idx = Number(choiceIndex);
      if (!tweetId || !poll || !Array.isArray(poll.choices) || !Number.isInteger(idx) || idx < 1 || idx > poll.choices.length) {
        return { ok: false };
      }
      if (poll.isFinal || poll.selectedChoiceIndex > 0) return { ok: false };
      const uid = String(getLoggedInUserId() || '');
      const storeUid = typeof store?.getAccountUid === 'function' ? String(store.getAccountUid() || '') : '';
      const boundUid = String(expectedAccountUid || '').trim();
      const acctGen =
        typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
          ? state.accountSwitchGeneration
          : 0;
      if (
        !uid ||
        (boundUid && boundUid !== uid) ||
        (expectedAccountGen !== null && expectedAccountGen !== acctGen) ||
        (storeUid && storeUid !== uid) ||
        !isWriteAccountStillActive(uid, acctGen)
      ) {
        showToast(t('err_acct_switched'));
        return { ok: false };
      }
      const voteKey = `${uid}:${tweetId}`;
      if (inFlightPollVotes.has(voteKey)) return { ok: false };
      inFlightPollVotes.add(voteKey);
      const expectedCardUri = String(poll.cardUri || '');
      try {
        const host = location.hostname.endsWith('twitter.com') ? 'caps.twitter.com' : 'caps.x.com';
        const endpoint = `https://${host}/v2/capi/passthrough/1`;
        const params = new URLSearchParams();
        if (poll.cardUri) params.set('twitter:string:card_uri', poll.cardUri);
        params.set('twitter:long:original_tweet_id', tweetId);
        params.set('twitter:string:response_card_name', String(poll.cardName || `poll${poll.choices.length}choice_text_only`));
        params.set('twitter:string:cards_platform', 'Web-12');
        params.set('twitter:string:selected_choice', String(idx));
        const res = await xApi(endpoint, {
          method: 'POST',
          contentType: 'application/x-www-form-urlencoded',
          body: params.toString(),
          timeoutMs: 15_000,
          expectedAccountUid: uid,
          expectedAccountGen: acctGen,
        });
        if (
          !isWriteAccountStillActive(uid, acctGen) ||
          (typeof store?.getAccountUid === 'function' && store.getAccountUid() && store.getAccountUid() !== uid)
        ) {
          return { ok: false };
        }
        if (!res.ok) {
          showToast(res.error || t('masonry_poll_vote_fail'));
          return { ok: false, error: res.error || '' };
        }
        if (
          !res.data ||
          typeof res.data !== 'object' ||
          hasGraphqlErrors(res.data) ||
          (Array.isArray(res.data.errors) && res.data.errors.length > 0) ||
          res.data.error ||
          String(res.data.status || '').toUpperCase() === 'ERROR'
        ) {
          showToast(t('masonry_poll_vote_fail'));
          return { ok: false, error: 'Poll vote rejected' };
        }
        const bv = readCardBindingMap(res.data.card || (res.data.binding_values ? res.data : null));
        if (!bv) {
          showToast(t('masonry_poll_vote_fail'));
          return { ok: false, error: 'Missing poll card payload' };
        }
        const nextCounts = new Map();
        for (const ch of poll.choices) {
          const cVal = bv[`choice${ch.index}_count`]?.string_value ?? bv[`choice${ch.index}_count`]?.integer_value;
          if (cVal !== undefined && cVal !== null && cVal !== '' && Number.isFinite(Number(cVal))) {
            nextCounts.set(ch.index, Math.max(0, Number(cVal)));
          }
        }
        const selRaw = bv.selected_choice?.string_value ?? bv.selected_choice?.integer_value;
        const selVal = selRaw !== undefined && selRaw !== null && selRaw !== '' ? Number(selRaw) : NaN;
        const hasValidSel = Number.isInteger(selVal) && selVal >= 1 && selVal <= poll.choices.length;
        const serverFinal = bv.counts_are_final?.boolean_value === true;
        // Require explicit server confirmation (valid selected_choice or counts_are_final);
        // never fabricate selectedChoiceIndex when the server returns selected_choice=0 or omits it.
        if (!hasValidSel && !serverFinal) {
          showToast(t('masonry_poll_vote_fail'));
          return { ok: false, error: 'Poll vote not confirmed' };
        }
        const applyPollResult = (p) => {
          if (!p || !Array.isArray(p.choices)) return;
          if (expectedCardUri && p.cardUri && String(p.cardUri) !== expectedCardUri) return;
          for (const ch of p.choices) {
            if (nextCounts.has(ch.index)) ch.count = nextCounts.get(ch.index);
          }
          if (hasValidSel) p.selectedChoiceIndex = selVal;
          if (serverFinal) p.isFinal = true;
        };
        const latestLive = resolveLiveTweet();
        const latestPoll = latestLive && latestLive.poll ? latestLive.poll : null;
        applyPollResult(latestPoll);
        if (poll !== latestPoll) applyPollResult(poll);
        if (targetTweet && targetTweet.poll && targetTweet.poll !== latestPoll && targetTweet.poll !== poll) {
          applyPollResult(targetTweet.poll);
        }
        const confirmedPayload = {
          accountUid: uid,
          tweetId,
          cardUri: expectedCardUri,
          selectedChoiceIndex: hasValidSel ? selVal : 0,
          isFinal: serverFinal,
          counts: nextCounts,
        };
        if (typeof store?.recordConfirmedPoll === 'function') {
          store.recordConfirmedPoll(uid, tweetId, confirmedPayload);
        }
        if (typeof onPollConfirmed === 'function') {
          try {
            onPollConfirmed(confirmedPayload);
          } catch (_) {}
        }
        notifyPollUpdated(tweetId);
        return { ok: true, poll: latestPoll || poll, ended: Boolean(!hasValidSel && serverFinal) };
      } catch (_) {
        showToast(t('masonry_poll_vote_fail'));
        return { ok: false };
      } finally {
        inFlightPollVotes.delete(voteKey);
      }
    };

    return {
      reply, cancelReply,
      quote,
      votePoll,
      subscribePollUpdate,
      toggleLike,
      toggleRetweet,
      toggleBookmark,
      queue,
      openPopover,
      closePopover,
      buildDownloadBundle,
      buildMoreMenuItems,
      buildShareMenuItems,
      clearUserRelationOverrides,
      navigateSpa,
      copyTweetLink,
    };
  }

  // ---- View Layer (MediaPlaybackController, Card, Lightbox, Toolbar, VirtualView) ----
  function createMediaPlaybackController({ getAutoplayEnabled }) {
    const MAX_WARM_VIDEOS = 6;
    const MAX_PREWARM_VISIBLE = 2;
    const FAST_SCROLL_VELOCITY = 1.8;

    const registered = new Map(); // video -> { src, isGif, wrap, entryKey, priority, lastActiveAt, userPaused, savedTime }
    const warmSet = new Set();
    let playingVideo = null;
    let manualVideo = null;
    let lightboxVideo = null;
    let lightboxWasPlayingBeforeHide = false;
    let previewOpen = false;
    const previewTimes = new Map();
    let hoveredVideo = null;
    let settleTimer = 0;
    let fastScrolling = false;
    let playSeq = 0;
    const isNativeOverlayBlocking = () =>
      Boolean(typeof hasNativeOverlayDialog === 'function' && hasNativeOverlayDialog());
    const canAutoplay = () => !document.hidden && !previewOpen && !isNativeOverlayBlocking() &&
      !navigator.connection?.saveData && getAutoplayEnabled();

    const clearFailedPlayback = (video, seq, source) => {
      if (seq !== playSeq) return;
      const st = registered.get(video);
      if (playingVideo === video) playingVideo = null;
      if (source === 'manual' && manualVideo === video) manualVideo = null;
      if (st && st.wrap) {
        st.wrap.classList.remove('is-playing');
        if (!video || video.readyState < 2) st.wrap.classList.remove('is-ready');
      }
      if (st && typeof st.onSyncUi === 'function') {
        try {
          st.onSyncUi();
        } catch (_) {}
      }
    };

    const detachSource = (video, { force = false } = {}) => {
      const st = registered.get(video);
      if (!st) return;
      if (!force && isVideoProtectedFromRelease(video)) return;
      if (playingVideo === video) playSeq++;
      const pState = getInlineLikesPlayerState(video);
      try {
        if (video.currentTime > 0.2) st.savedTime = video.currentTime;
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch (_) {}
      warmSet.delete(video);
      if (pState) {
        pState.attached = false;
        pState.savedTime = st.savedTime || 0;
      }
      if (playingVideo === video) playingVideo = null;
      if (manualVideo === video) manualVideo = null;
      if (st.wrap) st.wrap.classList.remove('is-playing', 'is-ready', 'is-loading');
      if (pState && typeof pState.syncUi === 'function') {
        try {
          pState.syncUi();
        } catch (_) {}
      }
    };

    const evictIfOverBudget = (keepVideo) => {
      const vh = window.innerHeight || 900;
      while (warmSet.size >= MAX_WARM_VIDEOS) {
        let victim = null;
        let victimOffscreen = false;
        let victimTs = Infinity;
        for (const v of warmSet) {
          if (v === keepVideo || v === lightboxVideo || v === playingVideo || v === hoveredVideo) continue;
          if (isVideoProtectedFromRelease(v)) continue;
          const st = registered.get(v);
          let offscreen = !v.isConnected;
          if (!offscreen) {
            try {
              const r = v.getBoundingClientRect();
              offscreen = r.bottom < -120 || r.top > vh + 120;
            } catch (_) {}
          }
          const ts = st ? st.lastActiveAt || 0 : 0;
          if (!victim || (offscreen && !victimOffscreen) || (offscreen === victimOffscreen && ts < victimTs)) {
            victim = v;
            victimOffscreen = offscreen;
            victimTs = ts;
          }
        }
        if (!victim) break;
        detachSource(victim, { force: false });
      }
    };

    const attachSource = (video, { preload = 'auto' } = {}) => {
      const st = registered.get(video);
      if (!st || !st.src || !video.isConnected) return false;
      st.lastActiveAt = Date.now();
      const pState = getInlineLikesPlayerState(video);
      if (warmSet.has(video) && video.getAttribute('src') === st.src) {
        if (preload === 'auto' && video.preload !== 'auto') {
          try {
            video.preload = 'auto';
          } catch (_) {}
        }
        if (pState) pState.attached = true;
        return true;
      }
      evictIfOverBudget(video);
      try {
        video.preload = preload === 'metadata' ? 'metadata' : 'auto';
        video.setAttribute('src', st.src);
        warmSet.add(video);
        if (pState) {
          pState.attached = true;
          if (st.savedTime > 0.2 && !(pState.pendingRestoreTime > 0)) {
            pState.pendingRestoreTime = st.savedTime;
          }
        }
        return true;
      } catch (_) {
        return false;
      }
    };

    const pauseVideo = (video, { byUser = false } = {}) => {
      if (!video) return;
      const st = registered.get(video);
      if (st && byUser) st.userPaused = true;
      if (playingVideo === video) playSeq++;
      try {
        video.pause();
      } catch (_) {}
      if (playingVideo === video) playingVideo = null;
      if (byUser && manualVideo === video) manualVideo = null;
      if (st && st.wrap) st.wrap.classList.remove('is-playing');
    };

    const pauseAll = ({ except = null } = {}) => {
      for (const v of warmSet) {
        if (v === except) continue;
        if (isVideoProtectedFromRelease(v)) continue;
        pauseVideo(v, { byUser: false });
      }
      if (playingVideo && playingVideo !== except) {
        if (!isVideoProtectedFromRelease(playingVideo)) {
          pauseVideo(playingVideo, { byUser: false });
        } else {
          playSeq++;
          playingVideo = null;
        }
      }
    };

    const playVideo = (video, { source = 'auto' } = {}) => {
      const st = registered.get(video);
      if (!st || !video.isConnected) return;
      if (previewOpen && video !== lightboxVideo) return;
      if (document.hidden) return;
      if ((source === 'auto' || source === 'hover') &&
          (!canAutoplay() || fastScrolling || st.userPaused || manualVideo)) return;
      if (!attachSource(video, { preload: 'auto' })) return;

      pauseAll({ except: video });
      st.lastActiveAt = Date.now();
      if (source === 'manual') {
        st.userPaused = false;
        manualVideo = video;
      } else if (source === 'hover') {
        st.userPaused = false;
        if (manualVideo && manualVideo !== video) manualVideo = null;
      } else if (source === 'lightbox') {
        st.userPaused = false;
        lightboxVideo = video;
      }

      if (!st.isGif) {
        applySyncedVolumeToLikesVideo(video);
        video.muted = Boolean(videoVolumeSync.sessionMuted) || isZeroVideoVolume(video.volume);
      } else {
        video.muted = true;
      }

      if (st.wrap) {
        if (Number(video.readyState || 0) >= 2) {
          st.wrap.classList.add('is-ready');
          st.wrap.classList.remove('is-loading');
        } else {
          st.wrap.classList.add('is-loading');
        }
      }

      const seq = ++playSeq;
      playingVideo = video;
      try {
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch((err) => {
            if (seq !== playSeq || !video.isConnected || registered.get(video) !== st) return;
            const errName = err && err.name ? String(err.name) : '';
            if (errName === 'AbortError' && !video.paused) return;
            if (!video.muted && (!errName || errName === 'NotAllowedError')) {
              video.muted = true;
              const pState = getInlineLikesPlayerState(video);
              if (pState) pState.autoMutedFallback = true;
              if (typeof video._xenhSyncVolumeUi === 'function') {
                try {
                  video._xenhSyncVolumeUi();
                } catch (_) {}
              }
              try {
                const p2 = video.play();
                if (p2 && typeof p2.catch === 'function') {
                  p2.catch(() => clearFailedPlayback(video, seq, source));
                }
              } catch (_) {
                clearFailedPlayback(video, seq, source);
              }
            } else {
              clearFailedPlayback(video, seq, source);
            }
          });
        }
      } catch (_) {
        clearFailedPlayback(video, seq, source);
      }
    };

    const notifyMediaReset = (video) => {
      if (!video) return;
      if (playingVideo === video) {
        playSeq++;
        playingVideo = null;
      }
      if (manualVideo === video) manualVideo = null;
    };

    const evaluateVideos = () => {
      settleTimer = 0;
      fastScrolling = false;
      if (document.hidden || previewOpen) return;
      if (isNativeOverlayBlocking()) {
        pauseAll();
        return;
      }
      for (const video of warmSet) {
        if (isVideoProtectedFromRelease(video)) {
          pauseAll({ except: video });
          return;
        }
      }
      const auto = canAutoplay();
      if (manualVideo) {
        const mSt = registered.get(manualVideo);
        if (!mSt || !manualVideo.isConnected) {
          manualVideo = null;
        } else if (!isVideoProtectedFromRelease(manualVideo)) {
          const mScore = computeInlineLikesVideoViewportScore(manualVideo, { activeVideo: playingVideo, manualVideo });
          if (!(mScore.ratio > 0)) {
            manualVideo = null;
          }
        }
      }
      const manager = { activeVideo: playingVideo, manualVideo };
      const visible = [];
      const visibleWarm = new Set();
      for (const [v, st] of registered.entries()) {
        if (!v.isConnected || !st.src) continue;
        const { eligible, ratio, score } = computeInlineLikesVideoViewportScore(v, manager);
        if (ratio > 0 && warmSet.has(v)) {
          // Keep visible user-paused or already-buffered videos warm so pausing never wipes the frame.
          visibleWarm.add(v);
        }
        if (st.userPaused || (!auto && v !== manualVideo)) continue;
        if (v === manualVideo && (ratio > 0 || isVideoProtectedFromRelease(v))) {
          visible.push({ v, score: 10 });
        } else if (auto && eligible) {
          visible.push({ v, score: v === hoveredVideo ? 5 : score });
        }
      }
      visible.sort((a, b) => b.score - a.score);
      const prewarmTargets = new Set(visible.slice(0, MAX_PREWARM_VISIBLE).map(item => item.v));
      const keep = new Set([...prewarmTargets, ...visibleWarm]);
      const vh = window.innerHeight || 900;
      // Release videos that are far offscreen or paused without autoplay; retain recently viewed
      // nearby warm videos up to MAX_WARM_VIDEOS so scrolling back does not force re-fetch/re-decode.
      for (const v of Array.from(warmSet)) {
        if (keep.has(v)) continue;
        if (!auto && v !== manualVideo) {
          detachSource(v);
          continue;
        }
        let farOffscreen = !v.isConnected;
        if (!farOffscreen) {
          try {
            const r = v.getBoundingClientRect();
            farOffscreen = r.bottom < -vh * 0.5 || r.top > vh * 1.5;
          } catch (_) {
            farOffscreen = true;
          }
        }
        if (farOffscreen) detachSource(v);
      }
      const candidate = visible[0]?.v;
      if (candidate) {
        if (candidate !== playingVideo) {
          playVideo(candidate, { source: candidate === manualVideo ? 'manual' : 'auto' });
        } else {
          pauseAll({ except: candidate });
        }
      } else {
        pauseAll();
      }
      for (const v of prewarmTargets) if (v !== candidate) attachSource(v, { preload: 'metadata' });
      evictIfOverBudget(candidate || playingVideo);
    };

    const scheduleEvaluate = ({ velocity = 0, immediate = false } = {}) => {
      fastScrolling = velocity > FAST_SCROLL_VELOCITY;
      if (fastScrolling && playingVideo && playingVideo !== manualVideo && playingVideo !== lightboxVideo) {
        pauseVideo(playingVideo, { byUser: false });
      }
      if (settleTimer) clearTimeout(settleTimer);
      if (!registered.size || document.hidden || previewOpen) return;
      if (isNativeOverlayBlocking()) {
        pauseAll();
        return;
      }
      settleTimer = setTimeout(evaluateVideos, immediate ? 20 : 120);
    };

    const register = (video, opts) => {
      if (!video) return;
      if (!registered.size) listen(true);
      registered.set(video, {
        src: String(opts.src || ''),
        isGif: Boolean(opts.isGif),
        wrap: opts.wrap || null,
        entryKey: String(opts.entryKey || ''),
        onSyncUi: typeof opts.onSyncUi === 'function' ? opts.onSyncUi : null,
        lastActiveAt: 0,
        userPaused: false,
        savedTime: 0,
      });
    };

    const unregister = (video) => {
      if (!video) return;
      if (typeof video._xenhDestroyPlayer === 'function') {
        try {
          video._xenhDestroyPlayer();
        } catch (_) {}
      }
      if (hoveredVideo === video) hoveredVideo = null;
      if (lightboxVideo === video) lightboxVideo = null;
      detachSource(video, { force: true });
      registered.delete(video);
      if (!registered.size) {
        clearTimeout(settleTimer);
        settleTimer = 0;
        fastScrolling = false;
        listen(false);
      }
    };

    const syncAllMuteState = (muted) => {
      const isMuted = Boolean(muted);
      for (const v of registered.keys()) {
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
    };

    const setHover = (video, isHovering) => {
      if (isHovering) {
        hoveredVideo = video;
        if (!fastScrolling && canAutoplay()) scheduleEvaluate({ immediate: true });
      } else if (hoveredVideo === video) {
        hoveredVideo = null;
        if (!fastScrolling) scheduleEvaluate();
      }
    };

    const acquireLightbox = (video) => {
      previewOpen = true;
      lightboxWasPlayingBeforeHide = false;
      pauseAll({ except: video });
      lightboxVideo = video;
      const st = registered.get(video);
      if (!st) return;
      if (!st.isGif) {
        let bestTime = 0;
        for (const [v, other] of registered) {
          if (v !== video && other.src === st.src) {
            const candidate = Number(v.currentTime) || Number(other.savedTime) || 0;
            if (candidate > bestTime) bestTime = candidate;
          }
        }
        st.savedTime = previewTimes.get(st.src) ?? (bestTime || st.savedTime);
      }
      playVideo(video, { source: 'lightbox' });
    };

    const releaseLightbox = (video, switching = false) => {
      if (video && lightboxVideo === video) {
        const st = registered.get(video);
        if (st && !st.isGif && video.readyState >= 1) {
          const time = video.ended ? 0 : video.currentTime;
          previewTimes.set(st.src, time);
          for (const [v, other] of registered) {
            if (v === video || other.src !== st.src) continue;
            other.savedTime = time;
            const pState = getInlineLikesPlayerState(v);
            if (pState) pState.savedTime = time;
            if (warmSet.has(v)) {
              try { v.currentTime = time; } catch (_) {}
            }
          }
        }
        unregister(video);
        lightboxVideo = null;
      } else if (!video) {
        lightboxVideo = null;
      }
      lightboxWasPlayingBeforeHide = false;
      if (switching) return;
      previewOpen = false;
      previewTimes.clear();
      scheduleEvaluate({ immediate: true });
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        clearTimeout(settleTimer);
        settleTimer = 0;
        lightboxWasPlayingBeforeHide = Boolean(lightboxVideo && !lightboxVideo.paused);
        pauseAll();
        for (const v of Array.from(warmSet)) {
          if (v !== manualVideo && v !== lightboxVideo) detachSource(v);
        }
      } else if (previewOpen && lightboxVideo && lightboxWasPlayingBeforeHide) {
        lightboxWasPlayingBeforeHide = false;
        playVideo(lightboxVideo, { source: 'lightbox' });
      } else {
        lightboxWasPlayingBeforeHide = false;
        scheduleEvaluate({ immediate: true });
      }
    };
    const onFullscreenChange = () => {
      const fsEl = getActiveFullscreenElement();
      for (const [v, st] of registered.entries()) {
        const pState = getInlineLikesPlayerState(v);
        if (!pState || typeof pState.onFullscreenStateChange !== 'function') continue;
        const wrap = st && st.wrap;
        const isFs = Boolean(
          fsEl &&
            (fsEl === wrap ||
              fsEl === v ||
              (typeof fsEl.contains === 'function' && fsEl.contains(v)))
        );
        try {
          pState.onFullscreenStateChange(isFs);
        } catch (_) {}
      }
    };
    const listen = (enabled) => {
      const method = enabled ? 'addEventListener' : 'removeEventListener';
      document[method]('visibilitychange', onVisibilityChange);
      for (const name of ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange']) {
        document[method](name, onFullscreenChange);
      }
    };

    return {
      register,
      unregister,
      attachSource,
      isAttached: (video) => Boolean(video && warmSet.has(video)),
      getSavedTime: (video) => {
        const st = registered.get(video);
        return st ? Number(st.savedTime) || 0 : 0;
      },
      setPendingRestoreTime: (video, tSec) => {
        const st = registered.get(video);
        if (st) st.savedTime = Number(tSec) || 0;
      },
      syncAllMuteState,
      playVideo,
      pauseVideo,
      pauseAll,
      notifyMediaReset,
      setHover,
      acquireLightbox,
      releaseLightbox,
      scheduleEvaluate,
      getStats: () => ({
        registered: registered.size,
        warm: warmSet.size,
        playing: playingVideo ? 1 : 0,
      }),
      dispose: () => {
        if (settleTimer) {
          clearTimeout(settleTimer);
          settleTimer = 0;
        }
        listen(false);
        for (const v of Array.from(registered.keys())) {
          if (typeof v._xenhDestroyPlayer === 'function') {
            try {
              v._xenhDestroyPlayer();
            } catch (_) {}
          }
          detachSource(v, { force: true });
        }
        registered.clear();
        warmSet.clear();
        playingVideo = null;
        manualVideo = null;
        lightboxVideo = null;
        previewOpen = false;
        previewTimes.clear();
        hoveredVideo = null;
      },
    };
  }

  function applyMasonryCardMetrics(el, layout, width) {
    const { wide, narrow, avatar, pad } = layout.cardMetrics(width);
    el.classList.toggle('is-narrow', narrow);
    el.classList.toggle('is-wide', wide);
    el.classList.toggle('is-tiny', width < 268);
    el.style.setProperty('--mc-avatar', avatar + 'px');
    el.style.setProperty('--mc-pad', pad + 'px');
  }

  const MASONRY_TRANSLATE_ICON_PATH =
    'M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z';
  const NON_TRANSLATABLE_LANG_CODES = new Set(['und', 'zxx', 'qme', 'qht', 'qam', 'qst', 'art']);
  const displayNamesCache = new Map();

  function formatTranslationLanguageName(langCode, localizedName) {
    const pre = String(localizedName || '').trim();
    if (pre) return pre;
    const code = String(langCode || '').trim();
    if (!code || NON_TRANSLATABLE_LANG_CODES.has(code.toLowerCase())) return '';
    try {
      const locale = typeof getActiveLocale === 'function' ? getActiveLocale() : 'en';
      if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
        let dn = displayNamesCache.get(locale);
        if (!dn) {
          dn = new Intl.DisplayNames([locale], { type: 'language' });
          displayNamesCache.set(locale, dn);
        }
        const label = dn.of(code);
        if (label && label.toLowerCase() !== code.toLowerCase()) return label;
      }
    } catch (_) {}
    return code;
  }

  function resolveXTranslationTargetLang() {
    try {
      const docLang = String((document.documentElement && document.documentElement.lang) || '').trim();
      if (docLang) return docLang;
    } catch (_) {}
    const loc = typeof getActiveLocale === 'function' ? getActiveLocale() : 'en';
    if (loc === 'zh-CN') return 'zh-cn';
    if (loc === 'zh-TW') return 'zh-tw';
    return loc || 'en';
  }

  function normalizePrimaryLangSubtag(code) {
    const s = String(code || '').trim().toLowerCase();
    if (!s) return '';
    return s.split(/[-_]/)[0];
  }

  function normalizeTranslationTargetTag(code) {
    const s = String(code || '').trim().toLowerCase().replace(/_/g, '-');
    if (!s) return '';
    if (s === 'zh-tw' || s === 'zh-hk' || s === 'zh-mo' || s === 'zh-hant' || s.startsWith('zh-hant-')) {
      return 'zh-hant';
    }
    if (s === 'zh-cn' || s === 'zh-sg' || s === 'zh-hans' || s.startsWith('zh-hans-')) {
      return 'zh-hans';
    }
    return s.split('-')[0];
  }

  function isTranslationTargetLangMatch(cachedLang, targetLang) {
    const a = normalizeTranslationTargetTag(cachedLang);
    const b = normalizeTranslationTargetTag(targetLang);
    if (!a || !b) return true;
    return a === b;
  }

  function parseGrokTranslationNdjson(rawText) {
    const lines = String(rawText || '').split(/\r?\n/);
    let assembled = '';
    const mergedEntities = { urls: [], hashtags: [], symbols: [], user_mentions: [], timestamps: [] };
    let hasEntities = false;
    let hasError = false;
    let errCode = 0;
    let errMsg = '';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      let obj = null;
      try {
        obj = JSON.parse(line);
      } catch (_) {
        continue;
      }
      if (!obj || typeof obj !== 'object') continue;
      if (obj.error && typeof obj.error === 'object') {
        hasError = true;
        errCode = Number(obj.error.code) || errCode;
        errMsg = String(obj.error.message || errMsg || '');
        continue;
      }
      const res = obj.result;
      if (!res || typeof res !== 'object') continue;
      if (res.content_type && res.content_type !== 'POST') continue;
      if (typeof res.text === 'string') assembled += res.text;
      if (res.entities && typeof res.entities === 'object') {
        for (const k of ['urls', 'hashtags', 'symbols', 'user_mentions', 'timestamps']) {
          if (Array.isArray(res.entities[k]) && res.entities[k].length > 0) {
            mergedEntities[k] = res.entities[k];
            hasEntities = true;
          }
        }
      }
    }
    if (hasError) {
      return { ok: false, errorCode: errCode, errorMessage: errMsg || 'Translation error' };
    }
    const clean = assembled.trim();
    if (!clean) {
      return { ok: false, errorCode: errCode, errorMessage: errMsg || 'Empty translation' };
    }
    return { ok: true, text: clean, entities: hasEntities ? mergedEntities : null };
  }

  function createMasonryTranslationController({
    getAccountUid = () => String(getLoggedInUserId() || ''),
    getTargetLang = resolveXTranslationTargetLang,
    canShow = canShowTweet,
    requestTranslation = null,
    maxEntries = 300,
    ttlMs = 30 * 60_000,
    maxConcurrency = 2,
  } = {}) {
    const entries = new Map(); // tweetId -> state
    const inflight = new Map(); // reqKey -> Promise
    const listeners = new Map(); // tweetId -> Set<fn>
    const activeControllers = new Set();
    const waitQueue = [];
    let activeCount = 0;
    let generation = 0;
    let rateLimitedUntil = 0;

    const getSourceRev = (tweet) => {
      const txt = String((tweet && (tweet.rawText || tweet.text)) || '');
      return `${txt.length}:${txt.slice(0, 24)}:${txt.slice(-16)}`;
    };

    const notify = (tweetId) => {
      const set = listeners.get(tweetId);
      if (!set || set.size === 0) return;
      for (const fn of Array.from(set)) {
        try {
          fn(tweetId);
        } catch (_) {}
      }
    };

    const touchEntry = (tweetId, rec) => {
      entries.delete(tweetId);
      if (entries.size >= maxEntries) {
        const oldest = entries.keys().next().value;
        if (oldest !== undefined) entries.delete(oldest);
      }
      entries.set(tweetId, rec);
    };

    const getValidEntry = (tweetId, targetLang, sourceRev) => {
      const rec = entries.get(tweetId);
      if (!rec) return null;
      const now = Date.now();
      if (rec.expiresAt && now > rec.expiresAt) {
        entries.delete(tweetId);
        return null;
      }
      if (rec.targetLang && targetLang && !isTranslationTargetLangMatch(rec.targetLang, targetLang)) {
        entries.delete(tweetId);
        return null;
      }
      if (sourceRev && rec.sourceRev && rec.sourceRev !== sourceRev) {
        entries.delete(tweetId);
        return null;
      }
      return rec;
    };

    const seedFromTweet = (tweet) => {
      if (!tweet || !tweet.id) return false;
      const tid = String(tweet.id);
      const incoming = tweet.translation;
      if (!incoming || typeof incoming.text !== 'string' || !incoming.text.trim()) return false;
      const targetLang = getTargetLang();
      if (incoming.targetLang && !isTranslationTargetLangMatch(incoming.targetLang, targetLang)) return false;
      const sourceRev = getSourceRev(tweet);
      const existing = getValidEntry(tid, targetLang, sourceRev);
      if (existing && existing.translation && existing.translation.text) {
        let updated = false;
        if (!existing.translation.localizedSourceLang && incoming.localizedSourceLang) {
          existing.translation = { ...existing.translation, localizedSourceLang: incoming.localizedSourceLang };
          updated = true;
        }
        if (updated) notify(tid);
        return updated;
      }
      const next = {
        translation: {
          text: incoming.text.trim(),
          sourceLang: incoming.sourceLang || tweet.lang || null,
          localizedSourceLang: incoming.localizedSourceLang || null,
          targetLang: incoming.targetLang || targetLang,
          entities: incoming.entities || null,
          autoTranslated: Boolean(incoming.autoTranslated),
        },
        mode: existing?.userToggled ? existing.mode : incoming.autoTranslated ? 'translation' : 'original',
        userToggled: Boolean(existing?.userToggled),
        status: 'idle',
        error: '',
        targetLang: incoming.targetLang || targetLang,
        sourceRev,
        expiresAt: Date.now() + ttlMs,
      };
      touchEntry(tid, next);
      notify(tid);
      return true;
    };

    const seedFromParsedItem = (item) => {
      if (!item || typeof item !== 'object') return;
      const list = Array.isArray(item.extraTweets) && item.extraTweets.length > 0
        ? item.extraTweets
        : item.tweet
          ? [item.tweet]
          : [];
      for (let i = 0; i < list.length; i++) {
        const tw = list[i];
        if (!tw) continue;
        seedFromTweet(tw);
        if (tw.quoted) seedFromTweet(tw.quoted);
      }
    };

    const canOfferTranslation = (tweet, rec) => {
      if (!tweet || !tweet.id || !tweet.text) return false;
      if (canShow && !canShow(tweet)) return false;
      if (rec && rec.translation && rec.translation.text) return true;
      if (tweet.translation && tweet.translation.text) return true;
      if (tweet.isTranslatable === true) return true;
      if (tweet.isTranslatable === false) return false;
      // When X omits is_translatable (e.g. x-web timeline), offer manual translation
      // only if post language is known and differs from viewer target language.
      const src = normalizePrimaryLangSubtag(tweet.lang);
      const dst = normalizePrimaryLangSubtag(getTargetLang());
      if (!src || !dst || NON_TRANSLATABLE_LANG_CODES.has(src)) return false;
      return src !== dst;
    };

    const getState = (tweet) => {
      if (!tweet || !tweet.id) {
        return {
          showBar: false,
          hasTranslation: false,
          isShowingTranslation: false,
          translation: null,
          mode: 'original',
          status: 'idle',
          error: '',
        };
      }
      const tid = String(tweet.id);
      const targetLang = getTargetLang();
      const sourceRev = getSourceRev(tweet);
      let rec = getValidEntry(tid, targetLang, sourceRev);
      if (
        !rec &&
        tweet.translation &&
        tweet.translation.text &&
        (!tweet.translation.targetLang || isTranslationTargetLangMatch(tweet.translation.targetLang, targetLang))
      ) {
        rec = {
          translation: tweet.translation,
          mode: tweet.translation.autoTranslated ? 'translation' : 'original',
          userToggled: false,
          status: 'idle',
          error: '',
          targetLang: tweet.translation.targetLang || targetLang,
          sourceRev,
          expiresAt: Date.now() + ttlMs,
        };
        touchEntry(tid, rec);
      }
      const hasTranslation = Boolean(rec && rec.translation && rec.translation.text);
      const showBar = canOfferTranslation(tweet, rec);
      const status = (rec && rec.status) || 'idle';
      const mode = hasTranslation && rec.mode === 'translation' ? 'translation' : 'original';
      return {
        showBar,
        hasTranslation,
        isShowingTranslation: showBar && hasTranslation && mode === 'translation',
        translation: hasTranslation ? rec.translation : null,
        mode,
        status,
        error: (rec && rec.error) || '',
      };
    };

    const runWithLimit = (task) =>
      new Promise((resolve, reject) => {
        let settled = false;
        const entry = {
          exec: () => {
            if (settled) return;
            const slotGen = generation;
            activeCount++;
            Promise.resolve()
              .then(task)
              .then(
                (val) => {
                  settled = true;
                  resolve(val);
                },
                (err) => {
                  settled = true;
                  reject(err);
                }
              )
              .finally(() => {
                if (slotGen === generation) {
                  activeCount = Math.max(0, activeCount - 1);
                  const next = waitQueue.shift();
                  if (next) next.exec();
                }
              });
          },
          cancel: () => {
            if (settled) return;
            settled = true;
            resolve(false);
          },
        };
        if (activeCount < maxConcurrency) entry.exec();
        else waitQueue.push(entry);
      });

    const defaultRequestTranslation = async ({ tweetId, dstLang, expectedAccountUid, signal }) => {
      const result = await xApi('https://api.x.com/2/grok/translation.json', {
        method: 'POST',
        contentType: 'application/json',
        body: JSON.stringify({ content_type: 'POST', id: String(tweetId), dst_lang: String(dstLang) }),
        parseJson: false,
        readText: true,
        timeoutMs: 15_000,
        signal,
        expectedAccountUid,
      });
      if (!result.ok) {
        return {
          ok: false,
          status: result.status || 0,
          rateLimitedUntil: result.rateLimitedUntil || 0,
          accountMismatch: Boolean(result.accountMismatch),
          error: result.error || 'Request failed',
        };
      }
      const rawText =
        typeof result.rawText === 'string'
          ? result.rawText
          : result.res && typeof result.res.text === 'function'
            ? await result.res.text()
            : '';
      const parsed = parseGrokTranslationNdjson(rawText);
      if (!parsed.ok) {
        return { ok: false, status: result.status || 200, error: parsed.errorMessage || 'Empty translation' };
      }
      return { ok: true, text: parsed.text, entities: parsed.entities };
    };

    const fetchTranslation = async (tweet) => {
      if (!tweet || !tweet.id || !tweet.text) return false;
      if (canShow && !canShow(tweet)) return false;
      const uid = String(getAccountUid() || '');
      if (!uid) return false;
      const tid = String(tweet.id);
      const targetLang = getTargetLang();
      const sourceRev = getSourceRev(tweet);
      const gen = generation;
      const reqKey = JSON.stringify([uid, tid, targetLang, sourceRev]);

      if (rateLimitedUntil > Date.now()) {
        const rec = getValidEntry(tid, targetLang, sourceRev) || {
          translation: null,
          mode: 'original',
          userToggled: true,
          status: 'error',
          error: t('masonry_translation_failed'),
          targetLang,
          sourceRev,
          expiresAt: Date.now() + 60_000,
        };
        rec.status = 'error';
        rec.error = t('masonry_translation_failed');
        touchEntry(tid, rec);
        notify(tid);
        return false;
      }

      if (inflight.has(reqKey)) return inflight.get(reqKey);

      const pendingRec = getValidEntry(tid, targetLang, sourceRev) || {
        translation: null,
        mode: 'original',
        userToggled: true,
        status: 'loading',
        error: '',
        targetLang,
        sourceRev,
        expiresAt: Date.now() + ttlMs,
      };
      pendingRec.status = 'loading';
      pendingRec.error = '';
      pendingRec.userToggled = true;
      touchEntry(tid, pendingRec);
      notify(tid);

      const reqFn = requestTranslation || defaultRequestTranslation;
      const prom = runWithLimit(async () => {
        if (gen !== generation || String(getAccountUid() || '') !== uid) return false;
        if (rateLimitedUntil > Date.now()) {
          touchEntry(tid, {
            translation: pendingRec.translation || null,
            mode: 'original',
            userToggled: true,
            status: 'error',
            error: t('masonry_translation_failed'),
            targetLang,
            sourceRev,
            expiresAt: Date.now() + 60_000,
          });
          notify(tid);
          return false;
        }
        let res = null;
        const reqCtrl = typeof AbortController === 'function' ? new AbortController() : null;
        if (reqCtrl) activeControllers.add(reqCtrl);
        try {
          res = await reqFn({
            tweetId: tid,
            dstLang: targetLang,
            expectedAccountUid: uid,
            tweet,
            signal: reqCtrl ? reqCtrl.signal : undefined,
          });
        } catch (err) {
          res = { ok: false, error: String(err || '') };
        } finally {
          if (reqCtrl) activeControllers.delete(reqCtrl);
        }
        if (gen !== generation || String(getAccountUid() || '') !== uid) return false;
        if (res && res.rateLimitedUntil && res.rateLimitedUntil > Date.now()) {
          rateLimitedUntil = Math.max(rateLimitedUntil, res.rateLimitedUntil);
        } else if (res && res.status === 429) {
          rateLimitedUntil = Math.max(rateLimitedUntil, Date.now() + 60_000);
        }
        if (res && res.ok && typeof res.text === 'string' && res.text.trim()) {
          touchEntry(tid, {
            translation: {
              text: res.text.trim(),
              sourceLang: tweet.lang || null,
              localizedSourceLang: null,
              targetLang,
              entities: res.entities || null,
              autoTranslated: false,
            },
            mode: 'translation',
            userToggled: true,
            status: 'idle',
            error: '',
            targetLang,
            sourceRev,
            expiresAt: Date.now() + ttlMs,
          });
          notify(tid);
          return true;
        }
        touchEntry(tid, {
          translation: pendingRec.translation || null,
          mode: 'original',
          userToggled: true,
          status: 'error',
          error: t('masonry_translation_failed'),
          targetLang,
          sourceRev,
          expiresAt: Date.now() + 60_000,
        });
        notify(tid);
        return false;
      }).finally(() => {
        if (inflight.get(reqKey) === prom) inflight.delete(reqKey);
      });

      inflight.set(reqKey, prom);
      return prom;
    };

    const toggle = (tweet) => {
      if (!tweet || !tweet.id) return;
      const tid = String(tweet.id);
      const st = getState(tweet);
      if (st.status === 'loading') return;
      const targetLang = getTargetLang();
      const sourceRev = getSourceRev(tweet);
      if (st.isShowingTranslation) {
        const rec = getValidEntry(tid, targetLang, sourceRev);
        if (rec) {
          rec.mode = 'original';
          rec.userToggled = true;
          rec.status = 'idle';
          rec.error = '';
          touchEntry(tid, rec);
          notify(tid);
        }
        return;
      }
      if (st.hasTranslation) {
        const rec = getValidEntry(tid, targetLang, sourceRev);
        if (rec) {
          rec.mode = 'translation';
          rec.userToggled = true;
          rec.status = 'idle';
          rec.error = '';
          touchEntry(tid, rec);
          notify(tid);
        }
        return;
      }
      fetchTranslation(tweet);
    };

    const subscribe = (tweetId, fn) => {
      const tid = String(tweetId || '');
      if (!tid || typeof fn !== 'function') return () => {};
      let set = listeners.get(tid);
      if (!set) {
        set = new Set();
        listeners.set(tid, set);
      }
      set.add(fn);
      return () => {
        const cur = listeners.get(tid);
        if (!cur) return;
        cur.delete(fn);
        if (cur.size === 0) listeners.delete(tid);
      };
    };

    const reset = () => {
      generation++;
      activeCount = 0;
      for (const ctrl of Array.from(activeControllers)) {
        try {
          ctrl.abort();
        } catch (_) {}
      }
      activeControllers.clear();
      entries.clear();
      inflight.clear();
      const pending = waitQueue.splice(0, waitQueue.length);
      for (let i = 0; i < pending.length; i++) {
        try {
          pending[i].cancel();
        } catch (_) {}
      }
      rateLimitedUntil = 0;
      for (const tid of Array.from(listeners.keys())) notify(tid);
    };

    return {
      seedFromTweet,
      seedFromParsedItem,
      getState,
      toggle,
      fetchTranslation,
      subscribe,
      reset,
    };
  }

  function createMasonryCardRenderer({
    store,
    layout,
    media,
    actions,
    expandedKeys,
    translationCtrl = null,
    onOpenLightbox,
    onToggleExpand,
    onPinChange,
  }) {
    const icons = isNewXWebFrontend() ? NEW_X_TWEET_ICONS : CLASSIC_X_TWEET_ICONS;
    const syncActionButtons = (cardEl, tweetId) => {
      const v = store.getViewer(tweetId);
      const tw = store.getTweet(tweetId);
      cardEl.querySelectorAll('[data-xenh-mc-act="retweet"]').forEach((rtBtn) => {
        const rted = Boolean(v && v.retweeted);
        rtBtn.classList.toggle('is-retweeted', rted);
        const rtTip = rted ? t('masonry_unrepost') : t('likes_repost_btn');
        rtBtn.setAttribute('aria-label', rtTip);
        rtBtn.setAttribute('data-xenh-tip', rtTip);
        const cnt = rtBtn.querySelector('.xenh-mc-act-cnt');
        if (cnt) {
          const n =
            v && typeof v.retweetCount === 'number'
              ? v.retweetCount
              : Number(tw && tw.retweetCount) || 0;
          cnt.textContent = formatCompactNumber(n);
        }
      });
      cardEl.querySelectorAll('[data-xenh-mc-act="like"]').forEach((likeBtn) => {
        const liked = Boolean(v && v.favorited);
        likeBtn.classList.toggle('is-liked', liked);
        const likeTip = liked ? t('likes_unlike') : t('likes_like');
        likeBtn.setAttribute('aria-label', likeTip);
        likeBtn.setAttribute('data-xenh-tip', likeTip);
        const ico = likeBtn.querySelector('.xenh-mc-act-ico');
        if (ico) {
          const nextState = liked ? '1' : '0';
          if (ico.dataset.iconState !== nextState || !ico.firstChild) {
            ico.dataset.iconState = nextState;
            ico.replaceChildren(
              createSvgIcon(liked ? ICONS.heartFilled : icons.like, ico.dataset.iconSize || '18.75px')
            );
          }
        }
        const cnt = likeBtn.querySelector('.xenh-mc-act-cnt');
        if (cnt) cnt.textContent = v && v.favoriteCount !== null ? formatCompactNumber(v.favoriteCount) : '';
      });
      cardEl.querySelectorAll('[data-xenh-mc-act="bookmark"]').forEach((bmBtn) => {
        const bm = Boolean(v && v.bookmarked);
        bmBtn.classList.toggle('is-bookmarked', bm);
        const bmTip = bm ? t('likes_bm_del') : t('likes_bm_add');
        bmBtn.setAttribute('aria-label', bmTip);
        bmBtn.setAttribute('data-xenh-tip', bmTip);
        const ico = bmBtn.querySelector('.xenh-mc-act-ico');
        if (ico) {
          const nextState = bm ? '1' : '0';
          if (ico.dataset.iconState !== nextState || !ico.firstChild) {
            ico.dataset.iconState = nextState;
            ico.replaceChildren(
              createSvgIcon(bm ? ICONS.bookmarkFilled : icons.bookmark, ico.dataset.iconSize || '18.75px')
            );
          }
        }
        const cnt = bmBtn.querySelector('.xenh-mc-act-cnt');
        if (cnt) {
          const n =
            v && typeof v.bookmarkCount === 'number'
              ? v.bookmarkCount
              : typeof (tw && tw.bookmarkCount) === 'number'
                ? tw.bookmarkCount
                : 0;
          cnt.textContent = formatCompactNumber(n);
        }
      });
    };

    const prepareImage = (img, src, fallback, near) => {
      img.loading = near ? 'eager' : 'lazy';
      img.fetchPriority = near ? 'auto' : 'low';
      img.decoding = 'async';
      if (fallback && fallback !== src) {
        img.addEventListener(
          'error',
          () => {
            if (img.isConnected) img.src = fallback;
          },
          { once: true }
        );
      }
      if (src) img.src = src;
      return img;
    };

    const buildVideoElement = (m, entryKey, tweet, mediaIndex, colW, near) => {
      const isGif = m.type === 'animated_gif';
      const playUrl =
        (state.config.forceMaxMediaQuality ? m.videoUrl : m.balancedVideoUrl || m.videoUrl) || '';
      const video = createInlineLikesVideoPlayer(m, {
        compact: colW < 310,
        extraWrapClass: 'xenh-masonry-vplayer',
        extraVideoClass: 'xenh-masonry-video',
        posterLoading: near ? 'eager' : 'lazy',
        posterFallback: m.displayUrl || '',
        controller: {
          attach: (v) => media.attachSource(v),
          play: (v, opts) => media.playVideo(v, { source: opts && opts.manual ? 'manual' : 'auto' }),
          pause: (v, opts) => media.pauseVideo(v, opts),
          isAttached: (v) => media.isAttached(v),
          getSavedTime: (v) => media.getSavedTime(v),
          setPendingRestoreTime: (v, tSec) => media.setPendingRestoreTime(v, tSec),
          syncAllMuteState: (muted) => media.syncAllMuteState(muted),
          onPinChange: (reason, active) => onPinChange && onPinChange(entryKey, `video:${reason}`, active),
          onHoverChange: (hovering) => media.setHover(video, hovering),
          onReset: (v) => media.notifyMediaReset(v),
        },
      });
      const wrap = markMasonryOwn(video._xenhWrap);
      const pState = getInlineLikesPlayerState(video);
      media.register(video, {
        src: playUrl,
        isGif,
        wrap,
        entryKey,
        onSyncUi: pState && typeof pState.syncUi === 'function' ? pState.syncUi : null,
      });
      return { wrap, video };
    };

    const buildActionBar = (tweet, mediaIndex = -1, beforeNavigate = () => {}) => {
      // Native X Bottom Action Bar (Reply / Retweet / Like / Views / Bookmark / Share / Copy / Download)
      const hiddenBtns = (state.config && state.config.hiddenTweetButtons) || {};
      const actBar = document.createElement('div');
      actBar.className = 'xenh-mc-actions';
      actBar.setAttribute('role', 'group');

      const appendCountSlot = (tbtnKey, btn) => {
        const slot = document.createElement('div');
        slot.className = 'xenh-mc-act-slot';
        slot.setAttribute('data-xenh-tbtn', tbtnKey);
        slot.appendChild(btn);
        actBar.appendChild(slot);
      };

      const actRight = document.createElement('div');
      actRight.className = 'xenh-mc-act-right';

      if (!hiddenBtns.reply) {
        const replyBtn = document.createElement('button');
        replyBtn.type = 'button';
        replyBtn.className = 'xenh-mc-act has-count';
        replyBtn.setAttribute('data-xenh-mc-act', 'reply');
        replyBtn.setAttribute('aria-label', t('masonry_reply'));
        replyBtn.setAttribute('data-xenh-tip', t('masonry_reply'));
        const rIco = document.createElement('span');
        rIco.className = 'xenh-mc-act-ico';
        rIco.appendChild(createSvgIcon(icons.reply, '18.75px'));
        const rCnt = document.createElement('span');
        rCnt.className = 'xenh-mc-act-cnt';
        rCnt.textContent = formatCompactNumber(tweet.replyCount);
        replyBtn.appendChild(rIco);
        replyBtn.appendChild(rCnt);
        replyBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          beforeNavigate();
          actions.reply(tweet);
        });
        appendCountSlot('reply', replyBtn);
      }

      if (!hiddenBtns.retweet) {
        const myUid = getLoggedInUserId();
        const myHandle = getLoggedInHandle();
        const isSelfPost =
          (myUid && tweet.authorId && tweet.authorId === myUid) ||
          (myHandle && tweet.authorHandle && tweet.authorHandle.toLowerCase() === myHandle);
        const repostBlocked = Boolean(tweet.authorProtected && !isSelfPost);
        const rtBtn = document.createElement('button');
        rtBtn.type = 'button';
        rtBtn.className = 'xenh-mc-act has-count is-retweet';
        rtBtn.setAttribute('data-xenh-mc-act', 'retweet');
        rtBtn.setAttribute('aria-haspopup', 'menu');
        rtBtn.setAttribute('aria-expanded', 'false');
        if (repostBlocked) {
          rtBtn.disabled = true;
          rtBtn.setAttribute('aria-disabled', 'true');
        }
        const rtIco = document.createElement('span');
        rtIco.className = 'xenh-mc-act-ico';
        rtIco.appendChild(createSvgIcon(icons.retweet, '18.75px'));
        const rtCnt = document.createElement('span');
        rtCnt.className = 'xenh-mc-act-cnt';
        rtBtn.appendChild(rtIco);
        rtBtn.appendChild(rtCnt);
        rtBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (repostBlocked) return;
          hideHoverTooltip();
          const curV = store.getViewer(tweet.id);
          const isRted = Boolean(curV && curV.retweeted);
          actions.openPopover(rtBtn, [
            {
              icon: ICONS.retweet,
              label: isRted ? t('masonry_unrepost') : t('likes_repost_btn'),
              active: isRted,
              onSelect: () => actions.toggleRetweet(tweet.id),
            },
            {
              icon: ICONS.xwebEditPlus,
              label: t('masonry_quote_post'),
              onSelect: () => { beforeNavigate(); actions.quote(tweet); },
            },
            {
              icon: ICONS.externalLink,
              label: t('likes_view_post'),
              onSelect: () => { beforeNavigate(); actions.navigateSpa(tweet.tweetPath); },
            },
          ]);
        });
        appendCountSlot('retweet', rtBtn);
      }

      if (!hiddenBtns.like) {
        const likeBtn = document.createElement('button');
        likeBtn.type = 'button';
        likeBtn.className = 'xenh-mc-act has-count is-like';
        likeBtn.setAttribute('data-xenh-mc-act', 'like');
        const likeIco = document.createElement('span');
        likeIco.className = 'xenh-mc-act-ico';
        const likeCnt = document.createElement('span');
        likeCnt.className = 'xenh-mc-act-cnt';
        likeBtn.appendChild(likeIco);
        likeBtn.appendChild(likeCnt);
        likeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          actions.toggleLike(tweet.id);
        });
        appendCountSlot('like', likeBtn);
      }

      if (!hiddenBtns.views && tweet.viewsCount > 0) {
        const viewsBtn = document.createElement('button');
        viewsBtn.type = 'button';
        viewsBtn.className = 'xenh-mc-act has-count';
        viewsBtn.setAttribute('data-xenh-mc-act', 'views');
        viewsBtn.setAttribute('aria-label', t('likes_views_btn'));
        viewsBtn.setAttribute('data-xenh-tip', t('likes_views_btn'));
        const vIco = document.createElement('span');
        vIco.className = 'xenh-mc-act-ico';
        vIco.appendChild(createSvgIcon(icons.views, '18.75px'));
        const vCnt = document.createElement('span');
        vCnt.className = 'xenh-mc-act-cnt';
        vCnt.textContent = formatCompactNumber(tweet.viewsCount);
        viewsBtn.appendChild(vIco);
        viewsBtn.appendChild(vCnt);
        viewsBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (tweet.tweetPath) {
            actions.navigateSpa(`${tweet.tweetPath}/analytics`);
          }
        });
        appendCountSlot('views', viewsBtn);
      }

      if (!hiddenBtns.bookmark) {
        const bmBtn = document.createElement('button');
        bmBtn.type = 'button';
        bmBtn.className = 'xenh-mc-act is-icon-only';
        bmBtn.setAttribute('data-xenh-mc-act', 'bookmark');
        bmBtn.setAttribute('data-xenh-tbtn', 'bookmark');
        const bmIco = document.createElement('span');
        bmIco.className = 'xenh-mc-act-ico';
        bmBtn.appendChild(bmIco);
        bmBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          actions.toggleBookmark(tweet.id);
        });
        actRight.appendChild(bmBtn);
      }

      if (!hiddenBtns.share) {
        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'xenh-mc-act is-icon-only';
        shareBtn.setAttribute('data-xenh-tbtn', 'share');
        shareBtn.setAttribute('aria-haspopup', 'menu');
        shareBtn.setAttribute('aria-expanded', 'false');
        shareBtn.setAttribute('aria-label', t('tbtn_share'));
        shareBtn.setAttribute('data-xenh-tip', t('tbtn_share'));
        shareBtn.appendChild(createSvgIcon(icons.share, '18.75px'));
        shareBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          hideHoverTooltip();
          actions.openPopover(
            shareBtn,
            actions.buildShareMenuItems(tweet, {
              navigate: (p, opts) => {
                beforeNavigate();
                actions.navigateSpa(p, opts);
              },
              mediaIndex,
            }),
            { align: 'end' }
          );
        });
        actRight.appendChild(shareBtn);
      }

      if (state.config.enableCopyBtn) {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'xenh-mc-act is-icon-only';
        copyBtn.setAttribute('aria-label', t('copy_tweet_link'));
        copyBtn.setAttribute('data-xenh-tip', t('copy_tweet_link'));
        copyBtn.appendChild(createSvgIcon(ICONS.link, '16.5px'));
        copyBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const ok = await actions.copyTweetLink(tweet);
          if (ok) {
            copyBtn.classList.add('is-done');
            copyBtn.replaceChildren(createSvgIcon(ICONS.check, '16.5px'));
            setTimeout(() => {
              copyBtn.classList.remove('is-done');
              copyBtn.replaceChildren(createSvgIcon(ICONS.link, '16.5px'));
            }, 1400);
          }
        });
        actRight.appendChild(copyBtn);
      }

      if (state.config.enableMediaDownloadBtn && canShowTweet(tweet) && tweet.media.length > 0) {
        const bundle = actions.buildDownloadBundle(tweet, mediaIndex);
        if (bundle) {
          const dlBtn = document.createElement('button');
          dlBtn.type = 'button';
          dlBtn.className = 'xenh-mc-act is-icon-only';
          applyDownloadButtonIdleState(dlBtn, bundle, '16.5px');
          dlBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (dlBtn._xenhSuppressNextClick) {
              dlBtn._xenhSuppressNextClick = false;
              return;
            }
            dlBtn._xenhCapsuleSuppressedUntilLeave = true;
            hideHoverTooltip();
            hideDownloadCapsule(true);
            if (dlBtn.classList.contains('xenh-busy')) return;
            runMediaDownload(dlBtn, bundle, '16.5px');
          });
          attachDownloadButtonStitchTriggers(dlBtn, { getBundle: () => bundle, svgWidth: '16.5px' });
          actRight.appendChild(dlBtn);
        }
      }

      if (actRight.childNodes.length > 0) actBar.appendChild(actRight);
      return actBar;
    };

    const buildTweetTextBlock = ({
      tweet: targetTweet,
      variant = 'card',
      entryKey = '',
      navigate = actions.navigateSpa,
      onHeightChange = null,
    }) => {
      if (!targetTweet || !targetTweet.text) return null;
      const clampable = variant === 'card' || variant === 'thread' || variant === 'quote';
      const expandKey =
        variant === 'card'
          ? String(entryKey || targetTweet.id || '')
          : `${entryKey || 'lb'}|${variant}|${targetTweet.id || ''}`;
      const textClass =
        variant === 'quote'
          ? 'xenh-mc-quote-text'
          : variant === 'lightbox'
            ? 'xenh-mlb-fulltext'
            : variant === 'reply'
              ? 'xenh-mlb-reply-text'
              : 'xenh-mc-text';

      const wrap = document.createElement('div');
      wrap.className = `xenh-mc-text-wrap is-variant-${variant}`;

      const transBar = document.createElement('div');
      transBar.className = 'xenh-mc-trans-bar';
      transBar.setAttribute('translate', 'no');
      transBar.hidden = true;
      wrap.appendChild(transBar);

      const origEl = document.createElement('div');
      origEl.className = textClass;
      origEl.setAttribute('data-testid', 'tweetText');
      origEl.setAttribute('data-xenh-text-role', 'original');
      origEl.setAttribute('dir', 'auto');
      if (targetTweet.lang) origEl.setAttribute('lang', targetTweet.lang);
      appendRichTweetText(origEl, targetTweet, navigate);
      wrap.appendChild(origEl);

      const transEl = document.createElement('div');
      transEl.className = textClass;
      transEl.setAttribute('data-xenh-text-role', 'translation');
      transEl.setAttribute('dir', 'auto');
      transEl.setAttribute('translate', 'no');
      transEl.hidden = true;
      wrap.appendChild(transEl);

      let expBtn = null;
      if (clampable) {
        expBtn = document.createElement('button');
        expBtn.type = 'button';
        expBtn.className = 'xenh-mc-expand-btn';
        expBtn.setAttribute('translate', 'no');
        expBtn.hidden = true;
        const toggleExpand = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (expandedKeys.has(expandKey)) expandedKeys.delete(expandKey);
          else expandedKeys.add(expandKey);
          syncOverflow();
          if (typeof onHeightChange === 'function') onHeightChange({ invalidate: true });
        };
        expBtn.addEventListener('click', toggleExpand);
        expBtn.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') toggleExpand(e);
        });
        wrap.appendChild(expBtn);
      }

      let renderedTransText = '';
      let lastBarSig = '';
      let destroyed = false;

      const stopCtrlEvent = (e) => {
        e.preventDefault();
        e.stopPropagation();
      };

      const renderTranslatedBody = (tr) => {
        if (!tr || !tr.text) return;
        if (renderedTransText === tr.text) return;
        renderedTransText = tr.text;
        transEl.replaceChildren();
        const dstLang = tr.targetLang || resolveXTranslationTargetLang();
        if (dstLang) transEl.setAttribute('lang', dstLang);
        const origUrls = Array.isArray(targetTweet.entities && targetTweet.entities.urls)
          ? targetTweet.entities.urls
          : [];
        const trUrls = Array.isArray(tr.entities && tr.entities.urls) ? tr.entities.urls : [];
        const mergedUrls = trUrls.length > 0 ? trUrls.concat(origUrls) : origUrls;
        appendRichTweetText(
          transEl,
          {
            rawText: tr.text,
            entities: { ...(tr.entities || {}), urls: mergedUrls },
            stripUrls: null,
          },
          navigate
        );
      };

      let lastOverflowExp = null;
      let lastOverflowLocale = '';
      let lastOverflowHidden = null;

      const prepareOverflow = () => {
        if (destroyed || !clampable || !expBtn) return false;
        const isExp = expandedKeys.has(expandKey);
        const loc = getActiveLocale();
        if (lastOverflowExp !== isExp) {
          origEl.classList.toggle('is-clamped', !isExp);
          transEl.classList.toggle('is-clamped', !isExp);
          expBtn.setAttribute('aria-expanded', String(isExp));
          lastOverflowExp = isExp;
          lastOverflowLocale = '';
        }
        if (lastOverflowLocale !== loc) {
          expBtn.textContent = isExp ? t('masonry_collapse_text') : t('masonry_expand_text');
          lastOverflowLocale = loc;
        }
        if (isExp) {
          if (lastOverflowHidden !== false) {
            expBtn.hidden = false;
            lastOverflowHidden = false;
          }
          return false;
        }
        return true;
      };

      const readOverflow = () => {
        if (destroyed || !clampable || !expBtn) return false;
        const activeEl = transEl.hidden ? origEl : transEl;
        return activeEl.scrollHeight > activeEl.clientHeight + 2;
      };

      const commitOverflow = (clipped) => {
        if (destroyed || !clampable || !expBtn) return;
        const nextHidden = !clipped;
        if (lastOverflowHidden !== nextHidden) {
          expBtn.hidden = nextHidden;
          lastOverflowHidden = nextHidden;
        }
      };

      const syncOverflow = () => {
        if (!prepareOverflow()) return;
        commitOverflow(readOverflow());
      };

      const syncTranslationUi = (notifyLayout = false) => {
        if (destroyed) return;
        const st = translationCtrl
          ? translationCtrl.getState(targetTweet)
          : {
              showBar: false,
              hasTranslation: false,
              isShowingTranslation: false,
              translation: null,
              mode: 'original',
              status: 'idle',
              error: '',
            };
        const prevShowing = !transEl.hidden;
        const prevBarVisible = !transBar.hidden;

        if (!st.showBar) {
          transBar.hidden = true;
          origEl.hidden = false;
          transEl.hidden = true;
        } else {
          transBar.hidden = false;
          transBar.setAttribute('aria-busy', String(st.status === 'loading'));
          const tr = st.translation;
          const langName = st.isShowingTranslation
            ? formatTranslationLanguageName(tr && (tr.sourceLang || targetTweet.lang), tr && tr.localizedSourceLang)
            : '';
          const barSig = `${st.status}|${st.isShowingTranslation ? 1 : 0}|${langName}|${getActiveLocale()}`;
          if (barSig !== lastBarSig) {
            lastBarSig = barSig;
            transBar.replaceChildren();
            const ico = document.createElement('span');
            ico.className = 'xenh-mc-trans-ico';
            ico.setAttribute('aria-hidden', 'true');
            ico.appendChild(createSvgIcon(MASONRY_TRANSLATE_ICON_PATH, variant === 'quote' ? '13px' : '14px'));
            transBar.appendChild(ico);

            if (st.status === 'loading') {
              const lbl = document.createElement('span');
              lbl.className = 'xenh-mc-trans-label';
              lbl.textContent = t('masonry_translating');
              transBar.appendChild(lbl);
            } else if (st.status === 'error') {
              const lbl = document.createElement('span');
              lbl.className = 'xenh-mc-trans-label';
              lbl.textContent = t('masonry_translation_failed');
              const retryBtn = document.createElement('button');
              retryBtn.type = 'button';
              retryBtn.className = 'xenh-mc-trans-btn';
              retryBtn.setAttribute('data-xenh-mc-act', 'translate');
              retryBtn.textContent = t('masonry_translation_retry');
              const onRetry = (e) => {
                stopCtrlEvent(e);
                translationCtrl && translationCtrl.fetchTranslation(targetTweet);
              };
              retryBtn.addEventListener('click', onRetry);
              retryBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') onRetry(e);
              });
              transBar.append(lbl, retryBtn);
            } else if (st.isShowingTranslation) {
              const lbl = document.createElement('span');
              lbl.className = 'xenh-mc-trans-label';
              lbl.textContent = langName
                ? t('masonry_translated_from', { lang: langName })
                : t('masonry_translated_generic');
              const origBtn = document.createElement('button');
              origBtn.type = 'button';
              origBtn.className = 'xenh-mc-trans-btn';
              origBtn.setAttribute('data-xenh-mc-act', 'translate');
              origBtn.textContent = t('masonry_show_original');
              const onToggle = (e) => {
                stopCtrlEvent(e);
                translationCtrl && translationCtrl.toggle(targetTweet);
              };
              origBtn.addEventListener('click', onToggle);
              origBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') onToggle(e);
              });
              transBar.append(lbl, origBtn);
            } else {
              const transBtn = document.createElement('button');
              transBtn.type = 'button';
              transBtn.className = 'xenh-mc-trans-btn';
              transBtn.setAttribute('data-xenh-mc-act', 'translate');
              transBtn.textContent = t('masonry_show_translation');
              const onToggle = (e) => {
                stopCtrlEvent(e);
                translationCtrl && translationCtrl.toggle(targetTweet);
              };
              transBtn.addEventListener('click', onToggle);
              transBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') onToggle(e);
              });
              transBar.appendChild(transBtn);
            }
          }
          if (st.isShowingTranslation && tr) {
            renderTranslatedBody(tr);
            origEl.hidden = true;
            transEl.hidden = false;
          } else {
            origEl.hidden = false;
            transEl.hidden = true;
          }
        }

        syncOverflow();
        if (
          notifyLayout &&
          typeof onHeightChange === 'function' &&
          (prevShowing !== !transEl.hidden || prevBarVisible !== !transBar.hidden || st.status !== 'idle')
        ) {
          onHeightChange({ invalidate: true });
        }
      };

      syncTranslationUi(false);
      const unsubTrans =
        translationCtrl && targetTweet.id
          ? translationCtrl.subscribe(targetTweet.id, () => syncTranslationUi(true))
          : null;

      return {
        el: wrap,
        prepareOverflow,
        readOverflow,
        commitOverflow,
        syncOverflow,
        destroy: () => {
          destroyed = true;
          if (unsubTrans) unsubTrans();
        },
      };
    };

    const formatPollRemaining = (poll) => {
      if (!poll) return '';
      if (poll.isFinal || (poll.endAtMs > 0 && Date.now() >= poll.endAtMs)) return t('masonry_poll_final');
      if (!(poll.endAtMs > 0)) return '';
      const diffMs = Math.max(0, poll.endAtMs - Date.now());
      const mins = Math.max(1, Math.ceil(diffMs / 60_000));
      if (mins >= 1440) return t('masonry_poll_left_d', { n: Math.floor(mins / 1440) });
      if (mins >= 60) return t('masonry_poll_left_h', { n: Math.floor(mins / 60) });
      return t('masonry_poll_left_m', { n: mins });
    };

    const formatPollVotesCount = (total) => {
      try {
        return Number(total || 0).toLocaleString(getActiveLocale() === 'en' ? 'en-US' : undefined);
      } catch (_) {
        return String(total || 0);
      }
    };

    const activeLivePolls = new Set();
    let livePollTickerId = 0;
    const stopLivePollTickerIfEmpty = () => {
      if (activeLivePolls.size === 0 && livePollTickerId) {
        clearInterval(livePollTickerId);
        livePollTickerId = 0;
      }
    };
    const ensureLivePollTicker = () => {
      if (livePollTickerId || activeLivePolls.size === 0) return;
      livePollTickerId = setInterval(() => {
        const now = Date.now();
        for (const rec of Array.from(activeLivePolls)) {
          if (!rec || !rec.box || !rec.box.isConnected) {
            activeLivePolls.delete(rec);
            continue;
          }
          const curPoll = typeof rec.getPoll === 'function' ? rec.getPoll() : rec.poll;
          if (!curPoll) {
            activeLivePolls.delete(rec);
            continue;
          }
          const expired = Boolean(curPoll.isFinal || (curPoll.endAtMs > 0 && now >= curPoll.endAtMs));
          if (expired) {
            curPoll.isFinal = true;
            activeLivePolls.delete(rec);
            if (!rec.renderedFinal) {
              rec.renderedFinal = true;
              try {
                rec.renderPollState();
              } catch (_) {}
            }
          } else if (rec.remSpan && rec.remSpan.isConnected) {
            const nextRem = formatPollRemaining(curPoll);
            if (nextRem && rec.remSpan.textContent !== nextRem) {
              rec.remSpan.textContent = nextRem;
            }
          }
        }
        stopLivePollTickerIfEmpty();
      }, 30_000);
    };

    const buildPollCard = (targetTweet, { compact = false, onHeightChange = null } = {}) => {
      const tweetId = String((targetTweet && targetTweet.id) || '');
      const getLiveTweet = () =>
        (tweetId && typeof store?.getTweet === 'function' ? store.getTweet(tweetId) : null) || targetTweet;
      const getLivePoll = () => {
        const lt = getLiveTweet();
        return (lt && lt.poll) || (targetTweet && targetTweet.poll) || null;
      };
      const initialPoll = getLivePoll();
      if (!initialPoll || !Array.isArray(initialPoll.choices) || initialPoll.choices.length < 2) return null;
      const box = document.createElement('div');
      box.className = `xenh-mc-poll${compact ? ' is-compact' : ''}`;
      if (!compact) box.addEventListener('click', (e) => e.stopPropagation());

      const cardAccountUid = String(
        (typeof store?.getAccountUid === 'function' ? store.getAccountUid() : '') ||
          getLoggedInUserId() ||
          ''
      );
      const cardAccountGen =
        typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
          ? state.accountSwitchGeneration
          : 0;
      const myUid = cardAccountUid || String(getLoggedInUserId() || '');
      const myHandle = String(getLoggedInHandle() || '').toLowerCase();
      const isSelfAuthor = Boolean(
        (myUid && targetTweet.authorId && String(targetTweet.authorId) === myUid) ||
          (myHandle && targetTweet.authorHandle && String(targetTweet.authorHandle).toLowerCase() === myHandle)
      );

      let voting = false;
      let livePollRec = null;
      let unsubPoll = null;
      const renderPollState = () => {
        const poll = getLivePoll();
        if (!poll || !Array.isArray(poll.choices) || poll.choices.length < 2) return;
        box.replaceChildren();
        const ended = Boolean(poll.isFinal || (poll.endAtMs > 0 && Date.now() >= poll.endAtMs));
        if (ended) poll.isFinal = true;
        const showResults = ended || poll.selectedChoiceIndex > 0 || isSelfAuthor || compact;
        const total = poll.choices.reduce((acc, ch) => acc + (Number(ch.count) || 0), 0);
        const maxCount = poll.choices.reduce((acc, ch) => Math.max(acc, Number(ch.count) || 0), 0);

        const listEl = document.createElement('div');
        listEl.className = 'xenh-mc-poll-list';
        listEl.setAttribute('role', showResults ? 'list' : 'radiogroup');

        for (let i = 0; i < poll.choices.length; i++) {
          const ch = poll.choices[i];
          if (showResults) {
            const pctNum = total > 0 ? (ch.count / total) * 100 : 0;
            const pctText = total > 0 ? `${pctNum % 1 === 0 ? pctNum.toFixed(0) : pctNum.toFixed(1)}%` : '0%';
            const isWinner = ended && ch.count === maxCount && maxCount > 0;
            const isSelected = poll.selectedChoiceIndex === ch.index;
            const row = document.createElement('div');
            row.className = `xenh-mc-poll-row${isWinner ? ' is-winner' : ''}${isSelected ? ' is-selected' : ''}`;
            row.setAttribute('role', 'listitem');
            const bar = document.createElement('div');
            bar.className = 'xenh-mc-poll-bar';
            bar.style.width = `${Math.max(0, Math.min(100, pctNum)).toFixed(1)}%`;
            const lbl = document.createElement('span');
            lbl.className = 'xenh-mc-poll-label';
            appendTextWithTwemoji(lbl, ch.label);
            if (isSelected) {
              const chk = document.createElement('span');
              chk.className = 'xenh-mc-poll-check';
              chk.appendChild(createSvgIcon(ICONS.check, '14px'));
              lbl.appendChild(chk);
            }
            const pct = document.createElement('span');
            pct.className = 'xenh-mc-poll-pct';
            pct.textContent = pctText;
            row.append(bar, lbl, pct);
            listEl.appendChild(row);
          } else {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'xenh-mc-poll-opt-btn';
            btn.setAttribute('role', 'radio');
            btn.setAttribute('aria-checked', 'false');
            btn.disabled = voting;
            appendTextWithTwemoji(btn, ch.label);
            btn.addEventListener('click', async (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (voting || typeof actions.votePoll !== 'function') return;
              voting = true;
              renderPollState();
              await actions.votePoll(getLiveTweet(), ch.index, {
                expectedAccountUid: cardAccountUid,
                expectedAccountGen: cardAccountGen,
              });
              voting = false;
              if (!box.isConnected) return;
              renderPollState();
              if (typeof onHeightChange === 'function') onHeightChange({ invalidate: true });
            });
            listEl.appendChild(btn);
          }
        }
        box.appendChild(listEl);

        const meta = document.createElement('div');
        meta.className = 'xenh-mc-poll-meta';
        const votesSpan = document.createElement('span');
        votesSpan.textContent = t('masonry_poll_votes', { n: formatPollVotesCount(total) });
        meta.appendChild(votesSpan);
        const remText = formatPollRemaining(poll);
        let remSpan = null;
        if (remText) {
          const dot = document.createElement('span');
          dot.textContent = '·';
          remSpan = document.createElement('span');
          remSpan.textContent = remText;
          meta.append(dot, remSpan);
        }
        box.appendChild(meta);

        if (!ended && poll.endAtMs > 0) {
          if (!livePollRec) {
            livePollRec = { box, poll, getPoll: getLivePoll, renderPollState, remSpan, renderedFinal: false };
            activeLivePolls.add(livePollRec);
          } else {
            livePollRec.poll = poll;
            livePollRec.remSpan = remSpan;
            livePollRec.renderedFinal = false;
          }
          ensureLivePollTicker();
        } else if (livePollRec) {
          livePollRec.renderedFinal = true;
          activeLivePolls.delete(livePollRec);
          livePollRec = null;
          stopLivePollTickerIfEmpty();
        }
      };

      if (tweetId && typeof actions.subscribePollUpdate === 'function') {
        unsubPoll = actions.subscribePollUpdate(tweetId, () => {
          if (!box.isConnected) {
            if (unsubPoll) {
              unsubPoll();
              unsubPoll = null;
            }
            return;
          }
          renderPollState();
          if (typeof onHeightChange === 'function') onHeightChange({ invalidate: true });
        });
      }

      box._xenhDestroy = () => {
        if (unsubPoll) {
          unsubPoll();
          unsubPoll = null;
        }
        if (livePollRec) {
          activeLivePolls.delete(livePollRec);
          livePollRec = null;
          stopLivePollTickerIfEmpty();
        }
      };

      renderPollState();
      return box;
    };

    const appendCommunityNoteRichText = (container, text, entities, navigate) => {
      const str = String(text || '');
      if (!str) return;
      const chars = Array.from(str);
      const valid = Array.isArray(entities)
        ? entities.filter((e) => e && e.fromIndex >= 0 && e.toIndex > e.fromIndex && e.toIndex <= chars.length)
        : [];
      if (valid.length === 0) {
        appendTextWithTwemoji(container, str);
        return;
      }
      let cursor = 0;
      for (let i = 0; i < valid.length; i++) {
        const ent = valid[i];
        if (ent.fromIndex < cursor) continue;
        if (ent.fromIndex > cursor) {
          appendTextWithTwemoji(container, chars.slice(cursor, ent.fromIndex).join(''));
        }
        const rawSeg = chars.slice(ent.fromIndex, ent.toIndex).join('');
        if (ent.screenName) {
          const handle = ent.screenName.replace(/^@/, '');
          const a = document.createElement('a');
          a.href = `/${handle}`;
          a.textContent = rawSeg || `@${handle}`;
          a.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            navigate(`/${handle}`);
          });
          container.appendChild(a);
        } else if (ent.url && isSafeHttpUrl(ent.url)) {
          const a = document.createElement('a');
          a.href = ent.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = ent.displayUrl || rawSeg || ent.url;
          a.addEventListener('click', (e) => e.stopPropagation());
          container.appendChild(a);
        } else {
          appendTextWithTwemoji(container, rawSeg);
        }
        cursor = ent.toIndex;
      }
      if (cursor < chars.length) {
        appendTextWithTwemoji(container, chars.slice(cursor).join(''));
      }
    };

    const buildCommunityNoteBox = (targetTweet, navigate = actions.navigateSpa, { inQuote = false } = {}) => {
      const cn = targetTweet && targetTweet.communityNote;
      if (!cn || !cn.text) return null;
      const box = document.createElement('div');
      box.className = `xenh-mc-cn${inQuote ? ' is-in-quote' : ''}`;
      const isInternalPath = (u) => typeof u === 'string' && u.startsWith('/') && !u.startsWith('//');
      const openDest = (url) => {
        const dest = url || cn.destinationUrl || (cn.noteId ? `/i/birdwatch/n/${encodeURIComponent(cn.noteId)}` : '');
        if (!dest) return;
        if (isInternalPath(dest)) navigate(dest);
        else if (isSafeHttpUrl(dest)) window.open(dest, '_blank', 'noopener,noreferrer');
      };
      box.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('a, button')) return;
        e.stopPropagation();
        openDest(cn.destinationUrl);
      });

      const hdr = document.createElement('div');
      hdr.className = 'xenh-mc-cn-hdr';
      const ico = document.createElement('span');
      ico.className = 'xenh-mc-cn-ico';
      ico.appendChild(createSvgIcon(ICONS.communityNote, '16px'));
      const ttl = document.createElement('span');
      ttl.textContent = (inQuote ? cn.shortTitle || cn.title : cn.title || cn.shortTitle) || t('masonry_cn_title');
      hdr.append(ico, ttl);
      box.appendChild(hdr);

      if (cn.translated && (cn.localizedSourceLang || cn.sourceLang)) {
        const langName = formatTranslationLanguageName(cn.sourceLang, cn.localizedSourceLang);
        if (langName) {
          const trLine = document.createElement('div');
          trLine.className = 'xenh-mc-cn-trans';
          trLine.textContent = t('masonry_translated_from', { lang: langName });
          box.appendChild(trLine);
        }
      }

      const body = document.createElement('div');
      body.className = 'xenh-mc-cn-body';
      appendCommunityNoteRichText(body, cn.text, cn.entities, navigate);
      box.appendChild(body);

      if (cn.ctaPrompt || cn.ctaTitle || cn.ctaUrl) {
        const foot = document.createElement('div');
        foot.className = 'xenh-mc-cn-foot';
        if (cn.ctaPrompt) {
          const pr = document.createElement('span');
          pr.textContent = cn.ctaPrompt;
          foot.appendChild(pr);
        }
        const ctaDest = cn.ctaUrl || cn.destinationUrl || (cn.noteId ? `/i/birdwatch/n/${encodeURIComponent(cn.noteId)}` : '');
        if (ctaDest && (isInternalPath(ctaDest) || isSafeHttpUrl(ctaDest))) {
          const ctaLink = document.createElement('a');
          ctaLink.className = 'xenh-mc-cn-cta';
          ctaLink.href = ctaDest;
          if (!isInternalPath(ctaDest)) {
            ctaLink.target = '_blank';
            ctaLink.rel = 'noopener noreferrer';
          }
          ctaLink.textContent = cn.ctaTitle || t('masonry_cn_rate');
          ctaLink.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            openDest(ctaDest);
          });
          foot.appendChild(ctaLink);
        }
        if (foot.childNodes.length > 0) box.appendChild(foot);
      }

      return box;
    };

    const buildQuote = (tweet, navigate, near = true, opts = {}) => {
            const q = document.createElement('div');
            q.className = 'xenh-mc-quote';
            q.tabIndex = 0;
            q.setAttribute('role', 'link');
            q.addEventListener('keydown', (e) => {
              if (e.target !== q) return;
              if (e.key === 'Enter') q.click();
            });
            q.addEventListener('click', (e) => {
              if (e.target && e.target.closest && e.target.closest('a, button, .xenh-mc-trans-bar, .xenh-mc-expand-btn, .xenh-mc-poll:not(.is-compact), .xenh-mc-cn')) {
                return;
              }
              e.stopPropagation();
              if (tweet.quoted.tweetPath) navigate(tweet.quoted.tweetPath);
            });
            const qHdr = document.createElement('div');
            qHdr.className = 'xenh-mc-quote-hdr';
            qHdr.setAttribute('translate', 'no');
            if (tweet.quoted.avatar) {
              const qAv = document.createElement('img');
              qAv.className = 'xenh-mc-quote-av';
              qAv.alt = '';
              prepareImage(qAv, tweet.quoted.avatar, '', near);
              qHdr.appendChild(qAv);
            }
            const qName = document.createElement('span');
            qName.className = 'xenh-mc-quote-name';
            appendTextWithTwemoji(qName, tweet.quoted.authorName || tweet.quoted.authorHandle || '');
            qHdr.appendChild(qName);
            if (tweet.quoted.verified) {
              const qv = createSvgIcon(ICONS.verified, '14px');
              qv.style.color =
                tweet.quoted.verifiedType === 'Business' ? 'rgb(226, 183, 25)' : 'rgb(29, 155, 240)';
              qv.style.flexShrink = '0';
              qHdr.appendChild(qv);
            }
            if (tweet.quoted.authorHandle) {
              const qH = document.createElement('span');
              qH.className = 'xenh-mc-quote-handle';
              qH.textContent = `@${tweet.quoted.authorHandle}`;
              qHdr.appendChild(qH);
            }
            if (tweet.quoted.createdAt) {
              const qrt = formatTweetRelativeTime(tweet.quoted.createdAt);
              if (qrt && qrt.shortText) {
                const qDot = document.createElement('span');
                qDot.className = 'xenh-mc-dot';
                qDot.textContent = '·';
                const qTime = document.createElement('span');
                qTime.className = 'xenh-mc-quote-handle';
                qTime.textContent = qrt.shortText;
                qHdr.append(qDot, qTime);
              }
            }
            q.appendChild(qHdr);
            if (tweet.quoted.text) {
              const qBlock = buildTweetTextBlock({
                tweet: tweet.quoted,
                variant: 'quote',
                entryKey: opts.entryKey || '',
                navigate,
                onHeightChange: opts.onHeightChange || null,
              });
              if (qBlock) {
                opts.registerTextBlock?.(qBlock);
                q.appendChild(qBlock.el);
              }
            }
            if (Array.isArray(tweet.quoted.media) && tweet.quoted.media.length > 0) {
              const qMediaList = tweet.quoted.media.slice(0, 4);
              const qMediaBox = document.createElement('div');
              const qBlurred = !canShowTweet(tweet.quoted);
              qMediaBox.className = `xenh-mc-quote-media${qBlurred ? ' is-blurred' : ''}`;
              const qm0 = qMediaList[0];
              const qRatio =
                qMediaList.length === 1 && qm0 && qm0.width > 0 && qm0.height > 0
                  ? Math.max(0.45, Math.min(1.05, qm0.height / qm0.width))
                  : 0.56;
              qMediaBox.style.aspectRatio = `${(1 / qRatio).toFixed(3)}`;
              qMediaBox.style.maxHeight = '260px';
              const qGrid = document.createElement('div');
              qGrid.className = `xenh-mc-quote-media-grid is-count-${qMediaList.length}`;
              for (let qmi = 0; qmi < qMediaList.length; qmi++) {
                const qm = qMediaList[qmi];
                if (!qm) continue;
                const qCell = document.createElement('div');
                qCell.className = 'xenh-mc-quote-media-cell';
                const qImgSrc = qm.displayUrl || qm.poster || '';
                const qFallback = qImgSrc === qm.displayUrl ? qm.poster || '' : qm.displayUrl || '';
                if (qImgSrc) {
                  const qImg = document.createElement('img');
                  qImg.className = 'xenh-mc-quote-media-img';
                  qImg.alt = qm.alt || '';
                  if (qm.focusPos) qImg.style.objectPosition = qm.focusPos;
                  prepareImage(qImg, qImgSrc, qFallback, near);
                  qCell.appendChild(qImg);
                }
                if (qm.type === 'animated_gif') {
                  const gifTag = document.createElement('span');
                  gifTag.className = 'xenh-mc-quote-gif-tag';
                  gifTag.textContent = 'GIF';
                  qCell.appendChild(gifTag);
                } else if (qm.type === 'video' || qm.hlsOnly) {
                  const badge = document.createElement('div');
                  badge.className = 'xenh-mc-quote-video-badge';
                  const circle = document.createElement('span');
                  circle.appendChild(createSvgIcon(ICONS.play, '18px'));
                  badge.appendChild(circle);
                  qCell.appendChild(badge);
                }
                qGrid.appendChild(qCell);
              }
              qMediaBox.appendChild(qGrid);
              q.appendChild(qMediaBox);
            }
            if (tweet.quoted.poll) {
              const qPollEl = buildPollCard(tweet.quoted, { compact: true });
              if (qPollEl) {
                if (typeof opts.registerCleanup === 'function' && typeof qPollEl._xenhDestroy === 'function') {
                  opts.registerCleanup(qPollEl._xenhDestroy);
                }
                q.appendChild(qPollEl);
              }
            }
            if (tweet.quoted.communityNote) {
              const qCnEl = buildCommunityNoteBox(tweet.quoted, navigate, { inQuote: true });
              if (qCnEl) q.appendChild(qCnEl);
            }
            return q;
    };

    const buildAuthorInlineLine = (targetTweet, navigate = actions.navigateSpa) => {
        const tAuthorPath = targetTweet.authorHandle ? `/${targetTweet.authorHandle}` : targetTweet.tweetPath;
        const authorLine = document.createElement('div');
        authorLine.className = 'xenh-mc-author-inline';

        const nameA = document.createElement('a');
        nameA.className = 'xenh-mc-name';
        nameA.href = tAuthorPath;
        appendTextWithTwemoji(nameA, targetTweet.authorName || targetTweet.authorHandle || '');
        nameA.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          navigate(tAuthorPath);
        });
        authorLine.appendChild(nameA);

        if (targetTweet.verified) {
          const vSvg = createSvgIcon(ICONS.verified, '15px');
          vSvg.style.color =
            targetTweet.verifiedType === 'Business' ? 'rgb(226, 183, 25)' : 'rgb(29, 155, 240)';
          vSvg.style.flexShrink = '0';
          authorLine.appendChild(vSvg);
        }

        if (targetTweet.authorHandle) {
          const hA = document.createElement('a');
          hA.className = 'xenh-mc-handle';
          hA.href = tAuthorPath;
          hA.textContent = `@${targetTweet.authorHandle}`;
          hA.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            navigate(tAuthorPath);
          });
          authorLine.appendChild(hA);
        }

        if (targetTweet.createdAt) {
          const rt = formatTweetRelativeTime(targetTweet.createdAt);
          if (rt && rt.shortText) {
            const dot = document.createElement('span');
            dot.className = 'xenh-mc-dot';
            dot.textContent = '·';
            authorLine.appendChild(dot);
            const tm = document.createElement('a');
            tm.className = 'xenh-mc-time';
            tm.href = targetTweet.tweetPath;
            tm.textContent = rt.shortText;
            if (rt.fullText) tm.title = rt.fullText;
            tm.addEventListener('click', (e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              navigate(targetTweet.tweetPath);
            });
            authorLine.appendChild(tm);
          }
        }
        return authorLine;
      };

    const renderCard = ({ entry, tweet, colWidth, near = true }) => {
      const buildMask = (target) => {
        const mask = document.createElement('div');
        mask.className = 'xenh-mc-sensitive';
        const msg = document.createElement('div');
        msg.textContent = target.visibility?.interstitialText || t('masonry_sensitive_mask');
        const show = document.createElement('button');
        show.type = 'button';
        show.className = 'xenh-masonry-tb-btn';
        show.textContent = t('masonry_sensitive_show');
        show.addEventListener('click', e => {
          e.stopPropagation();
          revealTweet(target);
          onToggleExpand?.(entry.key, { remount: true });
        });
        mask.append(msg, show);
        return mask;
      };
      const initCardImage = (img, src, fallback = '') => prepareImage(img, src, fallback, near);
      const card = markMasonryOwn(document.createElement('article'));
      card.className = 'xenh-masonry-card';
      applyMasonryCardMetrics(card, layout, colWidth);
      card.setAttribute('data-xenh-mc-key', entry.key);
      card.setAttribute('data-xenh-mc-tid', tweet.id);
      card.style.width = `${colWidth}px`;
      const ownedVideos = [];
      const textBlocks = [];
      const registerTextBlock = (tb) => {
        if (tb) textBlocks.push(tb);
      };
      const notifyCardTextHeight = ({ invalidate = false } = {}) => {
        if (typeof onToggleExpand === 'function') onToggleExpand(entry.key, { remount: false, invalidate });
      };
      let mediaBoxEl = null;

      const onFocusIn = () => onPinChange && onPinChange(entry.key, 'focus', true);
      const onFocusOut = (ev) => {
        if (!card.contains(ev.relatedTarget)) {
          onPinChange && onPinChange(entry.key, 'focus', false);
        }
      };
      card.addEventListener('focusin', onFocusIn);
      card.addEventListener('focusout', onFocusOut);

      // Clicking blank tweet area opens native tweet detail (matches native X article behavior)
      card.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const tgt = e.target;
        if (
          tgt &&
          tgt.closest &&
          tgt.closest('a, button, input, video, .xenh-mc-media, .xenh-mc-quote, .xenh-mc-poll, .xenh-mc-cn, .xenh-mc-actions, .xenh-mc-trans-bar, .xenh-mc-expand-btn')
        ) {
          return;
        }
        try {
          const sel = window.getSelection();
          if (sel && !sel.isCollapsed && sel.toString().trim()) return;
        } catch (_) {}
        actions.navigateSpa(tweet.tweetPath);
      });

      const authorPath = tweet.authorHandle ? `/${tweet.authorHandle}` : tweet.tweetPath;

      const isThreadCard =
        entry.kind === 'thread' &&
        Array.isArray(entry.threadTweetIds) &&
        entry.threadTweetIds.length >= 2;

      const buildMoreBtnForTweet = (targetTweet) => {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'xenh-mc-more-btn';
        moreBtn.setAttribute('data-xenh-mc-act', 'more');
        moreBtn.setAttribute('aria-haspopup', 'menu');
        moreBtn.setAttribute('aria-expanded', 'false');
        moreBtn.setAttribute('aria-label', t('masonry_more_btn'));
        moreBtn.setAttribute('data-xenh-tip', t('masonry_more_btn'));
        moreBtn.appendChild(createSvgIcon(ICONS.moreDots, '17.5px'));
        moreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          hideHoverTooltip();
          actions.openPopover(
            moreBtn,
            actions.buildMoreMenuItems(targetTweet, { navigate: actions.navigateSpa }),
            { align: 'end' }
          );
        });
        return moreBtn;
      };

      const threadMediaRefs = [];
      const buildMediaBoxForTweet = (targetTweet, targetColW) => {
        const metrics = layout.computeMediaBoxMetrics(targetTweet, targetColW, isThreadCard);
        const mBox = document.createElement('div');
        mBox.className = 'xenh-mc-media';
        mBox.style.height = `${metrics.height}px`;
        if (metrics.isPortraitBox && metrics.width > 0) {
          mBox.style.width = `${metrics.width}px`;
          mBox.style.maxWidth = '100%';
        }

        const count = Math.min(4, targetTweet.media.length);
        const grid = document.createElement('div');
        grid.className = `xenh-mc-media-grid is-count-${count}`;
        const effMediaW = metrics.width > 0 ? metrics.width : targetColW;

        for (let mi = 0; mi < count; mi++) {
          const m = targetTweet.media[mi];
          const cell = document.createElement('div');
          cell.className = 'xenh-mc-media-cell';
          if ((m.type === 'video' || m.type === 'animated_gif') && m.videoUrl) {
            const { wrap, video } = buildVideoElement(m, entry.key, targetTweet, mi, effMediaW, near);
            ownedVideos.push(video);
            cell.appendChild(wrap);
            const preview = document.createElement('button');
            preview.type = 'button';
            preview.className = 'xenh-mc-video-preview';
            preview.setAttribute('aria-label', t('masonry_preview'));
            preview.appendChild(createSvgIcon(ICONS.fullscreen, '17px'));
            preview.addEventListener('click', e => {
              e.stopPropagation();
              preview.focus({ preventScroll: true });
              onOpenLightbox?.(entry.key, mi, targetTweet.id);
            });
            cell.appendChild(preview);
          } else {
            const img = document.createElement('img');
            img.className = 'xenh-mc-img';
            cell.tabIndex = 0;
            cell.setAttribute('role', 'button');
            cell.setAttribute('aria-label', (m.hlsOnly ? t('likes_view_post') : t('masonry_preview')) + ' ' + (mi + 1) + (m.alt ? ' · ' + m.alt : ''));
            cell.addEventListener('keydown', e => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              e.stopPropagation();
              cell.click();
            });
            img.alt = m.alt || '';
            if (m.focusPos) img.style.objectPosition = m.focusPos;
            const primarySrc = targetColW > 430 ? m.displayUrl || m.poster : m.poster || m.displayUrl;
            const fallbackSrc = primarySrc === m.displayUrl ? m.poster || '' : m.displayUrl || '';
            initCardImage(img, primarySrc, fallbackSrc);
            cell.appendChild(img);

            if (m.hlsOnly) {
              const hlsOv = document.createElement('div');
              hlsOv.className = 'xenh-mc-hls-overlay';
              const pCircle = document.createElement('div');
              pCircle.className = 'xenh-mc-hls-play';
              pCircle.appendChild(createSvgIcon(ICONS.play, '20px'));
              const pLbl = document.createElement('div');
              pLbl.className = 'xenh-mc-hls-label';
              pLbl.textContent = t('masonry_hls_notice');
              hlsOv.appendChild(pCircle);
              hlsOv.appendChild(pLbl);
              cell.appendChild(hlsOv);
              cell.addEventListener('click', (e) => {
                e.stopPropagation();
                actions.navigateSpa(targetTweet.tweetPath);
              });
            } else {
              if (count === 1 && metrics.isTall) {
                const fade = document.createElement('div');
                fade.className = 'xenh-mc-tall-fade';
                cell.appendChild(fade);
                const badge = document.createElement('span');
                badge.className = 'xenh-mc-badge';
                badge.textContent = t('masonry_tall_badge');
                cell.appendChild(badge);
              }
              const mediaIdx = mi;
              const subTid = targetTweet.id;
              cell.addEventListener('click', (e) => {
                e.stopPropagation();
                cell.focus({ preventScroll: true });
                if (typeof onOpenLightbox === 'function') onOpenLightbox(entry.key, mediaIdx, subTid);
              });
            }
          }
          grid.appendChild(cell);
        }
        mBox.appendChild(grid);
        return mBox;
      };

      if (entry.pinned) {
        const pinRow = document.createElement('div');
        pinRow.className = 'xenh-mc-pinned';
        pinRow.appendChild(createSvgIcon(ICONS.pin, '13px'));
        const pinTxt = document.createElement('span');
        pinTxt.textContent = t('masonry_pinned_post');
        pinRow.appendChild(pinTxt);
        card.appendChild(pinRow);
      }

      if (isThreadCard) {
        card.classList.add('is-thread');
        const threadTweets = entry.threadTweetIds
          .map((id) => store.getTweet(id))
          .filter(Boolean);
        const totalInThread = threadTweets.length;
        const hiddenMiddle = totalInThread > 3 ? totalInThread - 2 : 0;
        const displayList =
          hiddenMiddle > 0 ? [threadTweets[0], threadTweets[totalInThread - 1]] : threadTweets;
        const threadList = document.createElement('div');
        threadList.className = 'xenh-mc-thread-list';

        for (let ti = 0; ti < displayList.length; ti++) {
          const subTw = displayList[ti];
          const isLastItem = ti === displayList.length - 1;
          const row = document.createElement('div');
          row.className = `xenh-mc-thread-item${isLastItem ? ' is-last' : ''}`;

          const rail = document.createElement('div');
          rail.className = 'xenh-mc-thread-rail';
          const subAuthorPath = subTw.authorHandle ? `/${subTw.authorHandle}` : subTw.tweetPath;
          const avLink = document.createElement('a');
          avLink.className = 'xenh-mc-avatar-link';
          avLink.href = subAuthorPath;
          avLink.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            actions.navigateSpa(subAuthorPath);
          });
          if (subTw.avatar) {
            const av = document.createElement('img');
            av.className = 'xenh-mc-avatar';
            av.alt = subTw.authorName;
            initCardImage(av, subTw.avatar);
            avLink.appendChild(av);
          }
          rail.appendChild(avLink);
          if (!isLastItem) {
            const line = document.createElement('div');
            line.className = 'xenh-mc-thread-line';
            rail.appendChild(line);
          }
          row.appendChild(rail);

          const body = document.createElement('div');
          body.className = 'xenh-mc-thread-body';

          const subHdr = document.createElement('div');
          subHdr.className = 'xenh-mc-thread-hdr';
          subHdr.appendChild(buildAuthorInlineLine(subTw));
          if (isLastItem) subHdr.appendChild(buildMoreBtnForTweet(subTw));
          body.appendChild(subHdr);

          const subNeedsMask = !canShowTweet(subTw);

          if (subNeedsMask) {
            body.appendChild(buildMask(subTw));
          } else {
            if (subTw.text) {
              const subTb = buildTweetTextBlock({
                tweet: subTw,
                variant: 'thread',
                entryKey: entry.key,
                navigate: actions.navigateSpa,
                onHeightChange: notifyCardTextHeight,
              });
              if (subTb) {
                registerTextBlock(subTb);
                body.appendChild(subTb.el);
              }
            }
            if (subTw.media.length > 0) {
              const subMBox = buildMediaBoxForTweet(subTw, colWidth);
              threadMediaRefs.push({ el: subMBox, tweet: subTw });
              body.appendChild(subMBox);
            }
            if (subTw.poll) {
              const subPollEl = buildPollCard(subTw, { onHeightChange: notifyCardTextHeight });
              if (subPollEl) body.appendChild(subPollEl);
            }
            if (subTw.communityNote) {
              const subCnEl = buildCommunityNoteBox(subTw, actions.navigateSpa);
              if (subCnEl) body.appendChild(subCnEl);
            }
            if (subTw.visibility && subTw.visibility.softInterventionText) {
              const sn = document.createElement('div');
              sn.className = 'xenh-mc-soft-notice';
              sn.textContent = subTw.visibility.softInterventionText;
              body.appendChild(sn);
            }
          }

          row.appendChild(body);
          threadList.appendChild(row);

          if (ti === 0 && hiddenMiddle > 0) {
            const gapLink = document.createElement('a');
            gapLink.className = 'xenh-mc-thread-gap';
            gapLink.href = tweet.tweetPath;
            const dots = document.createElement('span');
            dots.className = 'xenh-mc-thread-gap-dots';
            dots.textContent = '•••';
            const gapTxt = document.createElement('span');
            gapTxt.textContent = t('masonry_thread_more_count', { n: hiddenMiddle });
            gapLink.appendChild(dots);
            gapLink.appendChild(gapTxt);
            gapLink.addEventListener('click', (e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              actions.navigateSpa(tweet.tweetPath);
            });
            threadList.appendChild(gapLink);
          }
        }

        card.appendChild(threadList);

        const moreThreadLink = document.createElement('a');
        moreThreadLink.className = 'xenh-mc-thread-more';
        moreThreadLink.href = tweet.tweetPath;
        moreThreadLink.textContent = t('masonry_thread_show_full', { n: totalInThread });
        moreThreadLink.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          actions.navigateSpa(tweet.tweetPath);
        });
        card.appendChild(moreThreadLink);
      } else {
        {
          if (entry.repostedBy) {
            const rep = document.createElement('div');
            rep.className = 'xenh-mc-repost';
            rep.appendChild(createSvgIcon(ICONS.retweet, '13px'));
            const repTxt = document.createElement('span');
            repTxt.textContent = t('masonry_reposted_by', { name: entry.repostedBy });
            rep.appendChild(repTxt);
            card.appendChild(rep);
          }

          // Compact Single-Line Native Header
          const hdr = document.createElement('div');
          hdr.className = 'xenh-mc-header';

          const avLink = document.createElement('a');
          avLink.className = 'xenh-mc-avatar-link';
          avLink.href = authorPath;
          avLink.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            actions.navigateSpa(authorPath);
          });
          if (tweet.avatar) {
            const av = document.createElement('img');
            av.className = 'xenh-mc-avatar';
            av.alt = tweet.authorName;
            initCardImage(av, tweet.avatar);
            avLink.appendChild(av);
          }
          hdr.appendChild(avLink);
          hdr.appendChild(buildAuthorInlineLine(tweet));
          hdr.appendChild(buildMoreBtnForTweet(tweet));
          card.appendChild(hdr);

          if (tweet.inReplyToScreenName) {
            const repLine = document.createElement('div');
            repLine.className = 'xenh-mc-replyto';
            repLine.appendChild(document.createTextNode(t('likes_replying_to')));
            const repA = document.createElement('a');
            const repPath = `/${tweet.inReplyToScreenName}`;
            repA.href = repPath;
            repA.textContent = `@${tweet.inReplyToScreenName}`;
            repA.addEventListener('click', (e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              e.stopPropagation();
              actions.navigateSpa(repPath);
            });
            repLine.appendChild(repA);
            card.appendChild(repLine);
          }
        }

        // L4 Visibility / Sensitive Mask Guard
        const needsMask = !canShowTweet(tweet);

        if (needsMask) {
          card.appendChild(buildMask(tweet));
        } else {
          // Text (in All mode)
          if (tweet.text) {
            const tb = buildTweetTextBlock({
              tweet,
              variant: 'card',
              entryKey: entry.key,
              navigate: actions.navigateSpa,
              onHeightChange: notifyCardTextHeight,
            });
            if (tb) {
              registerTextBlock(tb);
              card.appendChild(tb.el);
            }
          }

          // Media Grid (aspect-locked before load)
          if (tweet.media.length > 0) {
            const mediaBox = buildMediaBoxForTweet(tweet, colWidth);
            mediaBoxEl = mediaBox;
            card.appendChild(mediaBox);
          }

          // Poll Card (interactive voting + live percentage results)
          if (tweet.poll) {
            const pollEl = buildPollCard(tweet, { onHeightChange: notifyCardTextHeight });
            if (pollEl) card.appendChild(pollEl);
          }

          // L2 Quoted Tweet or Link Card (All mode)
          if (canShowTweet(tweet.quoted)) {
            card.appendChild(
              buildQuote(tweet, actions.navigateSpa, near, {
                entryKey: entry.key,
                onHeightChange: notifyCardTextHeight,
                registerTextBlock,
              })
            );
          } else if (tweet.card) {
            const safeCardUrl = isSafeHttpUrl(tweet.card.url);
            const lc = document.createElement(safeCardUrl ? 'a' : 'div');
            lc.className = 'xenh-mc-linkcard';
            if (safeCardUrl) {
              lc.href = tweet.card.url;
              lc.target = '_blank';
              lc.rel = 'noopener noreferrer';
            }
            if (tweet.card.imgUrl) {
              const limg = document.createElement('img');
              limg.className = 'xenh-mc-linkcard-img';
              limg.alt = '';
              initCardImage(limg, tweet.card.imgUrl);
              lc.appendChild(limg);
            }
            const lbody = document.createElement('div');
            lbody.className = 'xenh-mc-linkcard-body';
            if (tweet.card.domain) {
              const ld = document.createElement('div');
              ld.className = 'xenh-mc-linkcard-domain';
              ld.textContent = tweet.card.domain;
              lbody.appendChild(ld);
            }
            const lt = document.createElement('div');
            lt.className = 'xenh-mc-linkcard-title';
            lt.textContent = tweet.card.title;
            lbody.appendChild(lt);
            lc.appendChild(lbody);
            card.appendChild(lc);
          }

          if (tweet.communityNote) {
            const cnEl = buildCommunityNoteBox(tweet, actions.navigateSpa);
            if (cnEl) card.appendChild(cnEl);
          }

          if (tweet.visibility && tweet.visibility.softInterventionText) {
            const sn = document.createElement('div');
            sn.className = 'xenh-mc-soft-notice';
            sn.textContent = tweet.visibility.softInterventionText;
            card.appendChild(sn);
          }
        }
      }

      card.appendChild(buildActionBar(tweet));
      syncActionButtons(card, tweet.id);

      return {
        el: card,
        tweetId: tweet.id,
        textBlocks,
        syncViewer: () => syncActionButtons(card, tweet.id),
        syncTextOverflow: () => {
          for (let i = 0; i < textBlocks.length; i++) {
            textBlocks[i].syncOverflow();
          }
        },
        updateWidth: (nextColW) => {
          card.style.width = `${nextColW}px`;
          applyMasonryCardMetrics(card, layout, nextColW);
          let mainMediaW = nextColW;
          if (mediaBoxEl && tweet.media.length > 0) {
            const m = layout.computeMediaBoxMetrics(tweet, nextColW);
            mediaBoxEl.style.height = `${m.height}px`;
            if (m.isPortraitBox && m.width > 0) {
              mediaBoxEl.style.width = `${m.width}px`;
              mediaBoxEl.style.maxWidth = '100%';
            } else {
              mediaBoxEl.style.width = '';
              mediaBoxEl.style.maxWidth = '';
            }
            if (m.width > 0) mainMediaW = m.width;
          }
          if (threadMediaRefs.length > 0) {
            for (let i = 0; i < threadMediaRefs.length; i++) {
              const ref = threadMediaRefs[i];
              const m = layout.computeMediaBoxMetrics(ref.tweet, nextColW, true);
              ref.el.style.height = `${m.height}px`;
              if (m.isPortraitBox && m.width > 0) {
                ref.el.style.width = `${m.width}px`;
                ref.el.style.maxWidth = '100%';
              } else {
                ref.el.style.width = '';
                ref.el.style.maxWidth = '';
              }
              const subW = m.width > 0 ? m.width : nextColW;
              ref.el.querySelectorAll('.xenh-masonry-vplayer').forEach((vp) => {
                vp.classList.toggle('is-compact', subW < 310);
              });
            }
          } else {
            for (const v of ownedVideos) {
              if (v && v._xenhWrap) v._xenhWrap.classList.toggle('is-compact', mainMediaW < 310);
            }
          }
        },
        destroy: () => {
          for (let i = 0; i < textBlocks.length; i++) textBlocks[i].destroy();
          textBlocks.length = 0;
          for (const p of card.querySelectorAll('.xenh-mc-poll')) {
            if (typeof p._xenhDestroy === 'function') p._xenhDestroy();
          }
          for (const v of ownedVideos) media.unregister(v);
          card.removeEventListener('focusin', onFocusIn);
          card.removeEventListener('focusout', onFocusOut);
          onPinChange && onPinChange(entry.key, 'focus', false);
          onPinChange && onPinChange(entry.key, 'seek', false);
          card.remove();
        },
      };
    };

    return { renderCard, buildAuthorInlineLine, buildQuote, buildPollCard, buildCommunityNoteBox, buildTweetTextBlock, buildActionBar, syncActionButtons };
  }

  function formatLightboxViewsCount(n) {
    const num = Number(n) || 0;
    if (num <= 0) return '';
    const loc = getActiveLocale();
    if ((loc === 'zh-CN' || loc === 'zh-TW' || loc === 'ja' || loc === 'ko') && num < 10_000) {
      try {
        return num.toLocaleString('en-US');
      } catch (_) {
        return String(num);
      }
    }
    if (num < 1_000) return String(num);
    return formatCompactNumber(num);
  }

  const tweetDetailCache = new Map(); // cacheKey -> { ts, data }
  const TWEET_DETAIL_CACHE_TTL_MS = 120_000;
  const TWEET_DETAIL_CACHE_MAX = 30;

  function convertRawDetailTweet(rawTweet, { trimReplyPrefix = false } = {}) {
    const model = parseSingleTweetModel(rawTweet, 0);
    if (!model) return null;
    const unwrapped = unwrapTweetResultObj(rawTweet) || rawTweet;
    const persp = (unwrapped && unwrapped.perspective) || {};
    const legacy = (unwrapped && unwrapped.legacy) || {};
    const details = (unwrapped && unwrapped.details) || {};
    model.favorited =
      typeof persp.favorited === 'boolean'
        ? persp.favorited
        : typeof legacy.favorited === 'boolean'
          ? legacy.favorited
          : false;
    if (trimReplyPrefix && !model.isNoteTweet && model.rawText) {
      const dtr = details.display_text_range || legacy.display_text_range;
      if (Array.isArray(dtr) && dtr.length >= 2 && Number(dtr[0]) > 0) {
        try {
          const chars = Array.from(String(model.rawText));
          const start = Math.max(0, Math.min(chars.length, Number(dtr[0]) || 0));
          const end = Math.max(start, Math.min(chars.length, Number(dtr[1]) || chars.length));
          const sliced = chars.slice(start, end).join('').trim();
          if (sliced) model.rawText = sliced;
        } catch (_) {}
      }
    }
    const converted = normalizeLegacyTweetToMasonry(model, 'detail');
    if (!converted || !converted.tweet) return null;
    return {
      tweet: converted.tweet,
      viewer: converted.viewer,
    };
  }

  function parseTweetDetailPayload(data, focalTweetId) {
    const focalIdStr = String(focalTweetId || '');
    const out = {
      focal: null,
      threads: [], // [{ id, items: [{ tweet, viewer }], moreCursor: { value, label } | null }]
      moduleAdds: [], // [{ moduleEntryId, items: [{ tweet, viewer }], moreCursor }]
      bottomCursor: '',
      bottomCursorType: '',
      bottomCursorLabel: '',
      bottomCursorIsShowMore: false,
      terminatedBottom: false,
      sawRelatedModule: false,
    };
    if (!data || typeof data !== 'object') return out;

    const mergeFocal = (candidate) => {
      if (!candidate || !candidate.tweet) return;
      if (!out.focal) {
        out.focal = candidate;
        return;
      }
      const curT = out.focal.tweet;
      const newT = candidate.tweet;
      if (newT.replyCount > curT.replyCount) curT.replyCount = newT.replyCount;
      if (newT.retweetCount > curT.retweetCount) curT.retweetCount = newT.retweetCount;
      if (newT.viewsCount > curT.viewsCount) curT.viewsCount = newT.viewsCount;
      if (newT.quoteCount > curT.quoteCount) curT.quoteCount = newT.quoteCount;
      if (typeof newT.authorFollowing === 'boolean') curT.authorFollowing = newT.authorFollowing;
      if (typeof newT.authorMuting === 'boolean') curT.authorMuting = newT.authorMuting;
      if (typeof newT.bookmarkCount === 'number' && (curT.bookmarkCount === null || newT.bookmarkCount > curT.bookmarkCount)) {
        curT.bookmarkCount = newT.bookmarkCount;
      }
      if (candidate.viewer && out.focal.viewer) {
        if (typeof candidate.viewer.bookmarkCount === 'number' && out.focal.viewer.bookmarkCount === null) {
          out.focal.viewer.bookmarkCount = candidate.viewer.bookmarkCount;
        }
        if (typeof candidate.viewer.favoriteCount === 'number' && out.focal.viewer.favoriteCount === null) {
          out.focal.viewer.favoriteCount = candidate.viewer.favoriteCount;
        }
      }
    };

    const directFocal = data?.data?.tweet_result_by_rest_id?.result;
    if (directFocal) {
      mergeFocal(convertRawDetailTweet(directFocal, { trimReplyPrefix: false }));
    }

    const tl =
      data?.data?.threaded_conversation_with_injections_v2 ||
      data?.data?.tweet_detail?.timeline ||
      null;
    const instructions = (tl && (tl.instructions || tl.timeline?.instructions)) || [];
    if (!Array.isArray(instructions)) return out;

    const isFilteredRelatedId = (eid) =>
      /(?:tweetdetailrelatedtweets|discover|related|who-to-follow|promoted|label-)/i.test(String(eid || ''));
    const isRelatedDiscoverId = (eid) =>
      /(?:tweetdetailrelatedtweets|discover|related)/i.test(String(eid || ''));
    const isShowMoreCursorType = (cType) =>
      /^(ShowMore|ShowMoreThreads|ShowMoreThreadsPrompt)$/i.test(String(cType || ''));
    const recordBottomCursor = (val, cursorType, label) => {
      if (!val) return;
      const isShowMore = isShowMoreCursorType(cursorType);
      if (out.bottomCursorIsShowMore && !isShowMore) return;
      out.bottomCursor = val;
      out.bottomCursorType = String(cursorType || '');
      out.bottomCursorLabel = String(label || '');
      out.bottomCursorIsShowMore = isShowMore;
    };

    const parseItemContent = (ic) => {
      if (!ic || typeof ic !== 'object') return null;
      const icType = ic.itemType || ic.__typename || '';
      if (icType === 'TimelineTimelineCursor') {
        const val = String(ic.value || '');
        if (!val) return null;
        const cType = String(ic.cursorType || ic.cursor_type || '');
        const label = String(
          ic.displayTreatment?.actionText ||
            ic.display_treatment?.action_text ||
            ic.display_treatment?.actionText ||
            ''
        );
        return { kind: 'cursor', cursorType: cType, value: val, label };
      }
      if (ic.promotedMetadata || ic.promoted_metadata) return null;
      const rawTw = ic.tweet_results?.result || ic.tweetResult?.result || null;
      if (!rawTw || rawTw.__typename === 'TweetTombstone') return null;
      const rawId = String((unwrapTweetResultObj(rawTw) || rawTw)?.rest_id || '');
      const parsed = convertRawDetailTweet(rawTw, { trimReplyPrefix: rawId !== focalIdStr });
      if (!parsed) return null;
      return { kind: 'tweet', ...parsed };
    };

    for (const instr of instructions) {
      if (!instr || typeof instr !== 'object') continue;
      const iType = instr.type || instr.__typename || '';

      if (iType === 'TimelineTerminateTimeline') {
        const dir = String(instr.direction || '').toLowerCase();
        if (dir === 'bottom' || dir === 'topandbottom') out.terminatedBottom = true;
        continue;
      }

      if (iType === 'TimelineAddToModule') {
        const modId = String(instr.moduleEntryId || instr.module_entry_id || '');
        const modItems = Array.isArray(instr.moduleItems || instr.module_items)
          ? instr.moduleItems || instr.module_items
          : [];
        const items = [];
        let moreCursor = null;
        for (const mi of modItems) {
          const ic = mi?.item?.itemContent || mi?.item?.content || null;
          const res = parseItemContent(ic);
          if (!res) continue;
          if (res.kind === 'tweet') {
            if (res.tweet.id !== focalIdStr) items.push({ tweet: res.tweet, viewer: res.viewer });
          } else if (res.kind === 'cursor') {
            moreCursor = { value: res.value, label: res.label };
          }
        }
        if (items.length > 0 || moreCursor) {
          out.moduleAdds.push({ moduleEntryId: modId, items, moreCursor });
        }
        continue;
      }

      const entries = Array.isArray(instr.entries) ? instr.entries : [];
      for (const entry of entries) {
        if (!entry || typeof entry !== 'object') continue;
        const eid = String(entry.entryId || entry.entry_id || '');
        if (isFilteredRelatedId(eid)) {
          if (isRelatedDiscoverId(eid)) out.sawRelatedModule = true;
          continue;
        }
        const content = entry.content;
        if (!content || typeof content !== 'object') continue;
        const cType = content.entryType || content.__typename || '';

        if (cType === 'TimelineTimelineCursor') {
          const cursorType = String(content.cursorType || content.cursor_type || '');
          const val = String(content.value || '');
          const label = String(
            content.displayTreatment?.actionText ||
              content.display_treatment?.action_text ||
              content.display_treatment?.actionText ||
              ''
          );
          if (val && /^(Bottom|ShowMore|ShowMoreThreads|ShowMoreThreadsPrompt)$/i.test(cursorType)) {
            recordBottomCursor(val, cursorType, label);
          }
          continue;
        }

        if (cType === 'TimelineTimelineModule') {
          const modItems = Array.isArray(content.items) ? content.items : [];
          const items = [];
          let moreCursor = null;
          for (const mi of modItems) {
            const miId = String(mi?.entryId || mi?.entry_id || '');
            if (isFilteredRelatedId(miId)) {
              if (isRelatedDiscoverId(miId)) out.sawRelatedModule = true;
              continue;
            }
            const ic = mi?.item?.itemContent || mi?.item?.content || null;
            const res = parseItemContent(ic);
            if (!res) continue;
            if (res.kind === 'tweet') {
              if (res.tweet.id === focalIdStr) {
                mergeFocal({ tweet: res.tweet, viewer: res.viewer });
              } else {
                items.push({ tweet: res.tweet, viewer: res.viewer });
              }
            } else if (res.kind === 'cursor') {
              moreCursor = { value: res.value, label: res.label };
            }
          }
          if (items.length > 0) {
            out.threads.push({ id: eid || `thread-${items[0].tweet.id}`, items, moreCursor });
          }
          continue;
        }

        if (cType === 'TimelineTimelineItem') {
          const ic = content.itemContent || content.content || null;
          const res = parseItemContent(ic);
          if (!res) continue;
          if (res.kind === 'cursor') {
            if (/^(Bottom|ShowMore|ShowMoreThreads|ShowMoreThreadsPrompt)$/i.test(res.cursorType) && res.value) {
              recordBottomCursor(res.value, res.cursorType, res.label);
            }
          } else if (res.kind === 'tweet') {
            if (res.tweet.id === focalIdStr) {
              mergeFocal({ tweet: res.tweet, viewer: res.viewer });
            } else {
              out.threads.push({
                id: eid || `reply-${res.tweet.id}`,
                items: [{ tweet: res.tweet, viewer: res.viewer }],
                moreCursor: null,
              });
            }
          }
        }
      }
    }

    if (!out.bottomCursorIsShowMore && (out.terminatedBottom || out.sawRelatedModule)) {
      out.bottomCursor = '';
      out.bottomCursorLabel = '';
      out.bottomCursorType = '';
    }

    return out;
  }

  async function fetchTweetDetailReplies({
    tweetId,
    cursor = '',
    rankingMode = 'Relevance',
    withFocalTweet = true,
    expectedAccountUid = '',
    bypassCache = false,
  }) {
    const tid = String(tweetId || '').trim();
    if (!tid) return { ok: false, error: 'Missing tweetId' };
    const uid = expectedAccountUid || getLoggedInUserId() || '';
    const isInitial = !cursor;
    const cacheKey = `${uid}|${tid}|${rankingMode}`;
    if (isInitial && !bypassCache) {
      const hit = tweetDetailCache.get(cacheKey);
      if (hit && Date.now() - hit.ts < TWEET_DETAIL_CACHE_TTL_MS) {
        return { ok: true, parsed: hit.data, fromCache: true };
      }
    }

    const requestXweb = async () => {
      const meta = state.likesQueryMeta && state.likesQueryMeta.TweetDetail;
      const queryId =
        (meta && meta.isXweb && meta.queryId) || DEFAULT_XWEB_TWEET_DETAIL_GQL_ID;
      const base =
        (meta && meta.isXweb && meta.base) ||
        (state.capturedGqlBase && /:\/\/api\.(?:x|twitter)\.com\/graphql/i.test(state.capturedGqlBase)
          ? state.capturedGqlBase
          : 'https://api.x.com/graphql');
      const variables = {
        ...getRelayPvVars(),
        cursor: cursor || null,
        focalTweetId: tid,
        rankingMode: rankingMode || null,
        withFocalTweet: Boolean(withFocalTweet),
      };
      let res = null;
      for (let attempt = 0; attempt < 6; attempt++) {
        const params = new URLSearchParams();
        params.set('variables', JSON.stringify(variables));
        const url = `${base}/${queryId}/TweetDetail?${params.toString()}`;
        res = await xApi(url, {
          contentType: 'application/json',
          timeoutMs: 15_000,
          expectedAccountUid: uid,
        });
        if (res.ok || res.status !== 422) break;
        const missing = extractMissingRelayVarsFrom422(res, variables, { allowGenericVars: true });
        if (!missing) break;
        Object.assign(variables, missing);
        captureRelayPvVarsFromObject(missing);
      }
      return res;
    };

    const requestClassic = async (forceRescan) => {
      if (forceRescan) scanWebpackForLikesQueryIds(true);
      const meta = state.likesQueryMeta && state.likesQueryMeta.TweetDetail;
      const classicId =
        (meta && !meta.isXweb && meta.queryId) ||
        (state.likesActionQueryIds.TweetDetail && !(meta && meta.isXweb)
          ? state.likesActionQueryIds.TweetDetail
          : '') ||
        DEFAULT_LIKES_GQL_IDS.TweetDetail;
      const base = `${location.origin}/i/api/graphql`;
      const variables = {
        focalTweetId: tid,
        with_rux_injections: false,
        rankingMode: rankingMode || 'Relevance',
        includePromotedContent: false,
        withCommunity: true,
        withQuickPromoteEligibilityTweetFields: true,
        withBirdwatchNotes: true,
        withVoice: true,
        ...(cursor ? { cursor } : {}),
      };
      const params = new URLSearchParams();
      params.set('variables', JSON.stringify(variables));
      params.set('features', buildLikesTimelineFeaturesJson());
      params.set('fieldToggles', buildLikesTimelineFieldTogglesJson());
      const url = `${base}/${classicId}/TweetDetail?${params.toString()}`;
      return xApi(url, {
        contentType: 'application/json',
        timeoutMs: 15_000,
        expectedAccountUid: uid,
      });
    };

    const preferXweb =
      isNewXWebFrontend() || Boolean(state.likesQueryMeta?.TweetDetail?.isXweb);
    let r = preferXweb ? await requestXweb() : await requestClassic(false);

    if (!r.ok && (r.status === 404 || r.status === 400 || r.status === 422)) {
      if (preferXweb) {
        if (r.status === 404 || r.status === 400) {
          if (state.likesQueryMeta?.TweetDetail?.isXweb) delete state.likesQueryMeta.TweetDetail;
        }
        const healed = await scanXWebScriptsForQueryIds(['TweetDetail'], true);
        if (healed && healed.TweetDetail) r = await requestXweb();
        if (!r.ok) r = await requestClassic(true);
      } else {
        r = await requestClassic(true);
        if (!r.ok) {
          const healed = await scanXWebScriptsForQueryIds(['TweetDetail'], false);
          if (healed && healed.TweetDetail) r = await requestXweb();
        }
      }
    }

    if (!r || !r.ok || !r.data) {
      return { ok: false, status: (r && r.status) || 0, error: t('masonry_lb_replies_fail') };
    }
    const parsed = parseTweetDetailPayload(r.data, tid);
    if (isInitial) {
      if (tweetDetailCache.size >= TWEET_DETAIL_CACHE_MAX) {
        const oldestKey = tweetDetailCache.keys().next().value;
        if (oldestKey) tweetDetailCache.delete(oldestKey);
      }
      tweetDetailCache.set(cacheKey, { ts: Date.now(), data: parsed });
    }
    return { ok: true, parsed };
  }

  async function postInlineReplyTweet({ replyToTweetId, text, expectedAccountUid = '', expectedAccountGen }) {
    const bodyText = String(text || '').trim();
    const targetId = String(replyToTweetId || '').trim();
    if (!bodyText || !targetId) return { ok: false };
    const uid = String(expectedAccountUid || getLoggedInUserId() || '');
    if (!uid) return { ok: false };
    const acctGen =
      typeof expectedAccountGen === 'number'
        ? expectedAccountGen
        : typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
          ? state.accountSwitchGeneration
          : 0;
    if (!isWriteAccountStillActive(uid, acctGen)) {
      return { ok: false, status: 0, accountMismatch: true, error: t('err_acct_switched') };
    }

    const sendXweb = async ({ allowHttpOn404 = false } = {}) => {
      if (!isWriteAccountStillActive(uid, acctGen)) {
        return { ok: false, status: 0, accountMismatch: true, error: t('err_acct_switched') };
      }
      const meta = state.likesQueryMeta && state.likesQueryMeta.CreateTweet;
      const queryId =
        (meta && meta.isXweb && meta.queryId) || DEFAULT_XWEB_CREATE_TWEET_GQL_ID;
      const base =
        (meta && meta.isXweb && meta.base) ||
        (state.capturedGqlBase && /:\/\/api\.(?:x|twitter)\.com\/graphql/i.test(state.capturedGqlBase)
          ? state.capturedGqlBase
          : 'https://api.x.com/graphql');
      const variables = {
        ...getRelayPvVars(),
        tweet_text: bodyText,
        reply: { in_reply_to_tweet_id: targetId, exclude_reply_user_ids: [] },
        media: { media_entities: [], possibly_sensitive: false },
        semantic_annotation_ids: [],
        isEdit: false,
      };
      // Prefer x-web's native Relay network so x-client-transaction-id and session binding are attached
      // (direct xApi without them is rejected by X with fake code 344 daily-limit error).
      const env = findLiveRelayEnvForAction();
      if (env) {
        if (!isWriteAccountStillActive(uid, acctGen)) {
          return { ok: false, status: 0, accountMismatch: true, error: t('err_acct_switched') };
        }
        const relayRes = await executeXwebRelayMutation(
          env,
          { id: queryId, name: 'CreateTweet', operationKind: 'mutation', metadata: {}, text: null },
          variables,
          15_000,
          { expectedAccountUid: uid, expectedAccountGen: acctGen }
        );
        if (relayRes.accountMismatch) return relayRes;
        if (relayRes.ok) return relayRes;
        // Never replay an already-dispatched ambiguous/timed-out/rejected write over HTTP fallback.
        if (
          (relayRes.dispatched && relayRes.status !== 404) ||
          (relayRes.status && relayRes.status !== 404) ||
          (relayRes.status === 404 && !allowHttpOn404)
        ) {
          return relayRes;
        }
      }
      let res = null;
      for (let attempt = 0; attempt < 4; attempt++) {
        if (!isWriteAccountStillActive(uid, acctGen)) {
          return { ok: false, status: 0, accountMismatch: true, error: t('err_acct_switched') };
        }
        res = await xApi(`${base}/${queryId}/CreateTweet`, {
          method: 'POST',
          contentType: 'application/json',
          body: JSON.stringify({ variables, queryId }),
          timeoutMs: 15_000,
          expectedAccountUid: uid,
          expectedAccountGen: acctGen,
        });
        if (res.accountMismatch || res.ok || res.status !== 422) break;
        const missing = extractMissingRelayVarsFrom422(res, variables, { allowGenericVars: true });
        if (!missing) break;
        Object.assign(variables, missing);
        captureRelayPvVarsFromObject(missing);
      }
      return res;
    };

    const sendClassic = async (forceRescan) => {
      if (!isWriteAccountStillActive(uid, acctGen)) {
        return { ok: false, status: 0, accountMismatch: true, error: t('err_acct_switched') };
      }
      if (forceRescan) scanWebpackForLikesQueryIds(true);
      const meta = state.likesQueryMeta && state.likesQueryMeta.CreateTweet;
      const queryId =
        (meta && !meta.isXweb && meta.queryId) ||
        (state.likesActionQueryIds.CreateTweet && !(meta && meta.isXweb)
          ? state.likesActionQueryIds.CreateTweet
          : '') ||
        DEFAULT_LIKES_GQL_IDS.CreateTweet;
      const base = `${location.origin}/i/api/graphql`;
      const variables = {
        tweet_text: bodyText,
        reply: { in_reply_to_tweet_id: targetId, exclude_reply_user_ids: [] },
        dark_request: false,
        media: { media_entities: [], possibly_sensitive: false },
        semantic_annotation_ids: [],
      };
      let featuresObj = {};
      try {
        featuresObj = JSON.parse(buildLikesTimelineFeaturesJson());
      } catch (_) {}
      return xApi(`${base}/${queryId}/CreateTweet`, {
        method: 'POST',
        contentType: 'application/json',
        body: JSON.stringify({ variables, features: featuresObj, queryId }),
        timeoutMs: 15_000,
        expectedAccountUid: uid,
        expectedAccountGen: acctGen,
      });
    };

    const preferXweb =
      isNewXWebFrontend() || Boolean(state.likesQueryMeta?.CreateTweet?.isXweb);
    let r = preferXweb ? await sendXweb({ allowHttpOn404: false }) : await sendClassic(false);
    if (r && !r.ok && r.status === 404 && !r.accountMismatch) {
      if (!isWriteAccountStillActive(uid, acctGen)) {
        return { ok: false, status: 0, accountMismatch: true, error: t('err_acct_switched') };
      }
      if (preferXweb) {
        if (state.likesQueryMeta?.CreateTweet?.isXweb) delete state.likesQueryMeta.CreateTweet;
        const healed = await scanXWebScriptsForQueryIds(['CreateTweet'], true);
        if (!isWriteAccountStillActive(uid, acctGen)) {
          return { ok: false, status: 0, accountMismatch: true, error: t('err_acct_switched') };
        }
        if (healed && healed.CreateTweet) r = await sendXweb({ allowHttpOn404: true });
      } else {
        r = await sendClassic(true);
      }
    }
    if (!r || !r.ok || !r.data || hasGraphqlErrors(r.data)) {
      return {
        ok: false,
        status: (r && r.status) || 0,
        accountMismatch: Boolean(r && r.accountMismatch),
        timeout: Boolean(r && r.timeout),
        dispatched: Boolean(r && r.dispatched),
        error:
          (r && r.accountMismatch && (r.error || t('err_acct_switched'))) ||
          (r && r.timeout && (r.error || t('err_timeout'))) ||
          '',
      };
    }
    const rawCreated = r.data?.data?.create_tweet?.tweet_results?.result || null;
    const created = rawCreated ? convertRawDetailTweet(rawCreated, { trimReplyPrefix: true }) : null;
    return { ok: true, created };
  }

  function formatNativePostTimestamp(createdAtVal) {
    if (!createdAtVal && createdAtVal !== 0) return '';
    let d;
    if (typeof createdAtVal === 'number') {
      d = new Date(createdAtVal);
    } else if (/^\d{10,16}$/.test(String(createdAtVal).trim())) {
      const n = Number(String(createdAtVal).trim());
      d = new Date(n < 1e12 ? n * 1000 : n);
    } else {
      d = new Date(createdAtVal);
    }
    if (Number.isNaN(d.getTime())) return '';
    const pad2 = (x) => String(x).padStart(2, '0');
    const loc = getActiveLocale();
    if (loc === 'zh-CN' || loc === 'zh-TW' || loc === 'ja') {
      return `${pad2(d.getHours())}:${pad2(d.getMinutes())} · ${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
    }
    if (loc === 'ko') {
      const h = d.getHours();
      const ampm = h < 12 ? '오전' : '오후';
      const h12 = h % 12 || 12;
      return `${ampm} ${h12}:${pad2(d.getMinutes())} · ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
    }
    try {
      const tStr = d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
      const dStr = d.toLocaleDateString(loc, { month: 'short', day: 'numeric', year: 'numeric' });
      return `${tStr} · ${dStr}`;
    } catch (_) {
      return `${pad2(d.getHours())}:${pad2(d.getMinutes())} · ${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }
  }

  function sampleLoggedInUserAvatar() {
    try {
      const acctBtn =
        document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]') ||
        document.querySelector(
          'button[aria-label="账号菜单"], button[aria-label="帳號選單"], button[aria-label="Account menu" i], button[aria-label="アカウントメニュー"], button[aria-label="계정 메뉴"], button[aria-label="Menú de cuenta" i]'
        );
      const img = acctBtn && acctBtn.querySelector('img[src*="profile_images"]');
      if (img && img.src) return img.src;
      const myHandle = typeof getLoggedInHandle === 'function' ? getLoggedInHandle() : '';
      if (myHandle) {
        const navImg = document.querySelector(`header a[href="/${myHandle}"] img[src*="profile_images"]`);
        if (navImg && navImg.src) return navImg.src;
      }
    } catch (_) {}
    return '';
  }

  function bindNativePhotoZoom(slideEl, photoBox, image, { onZoomIn } = {}) {
    let scale = 1;
    let tx = 0;
    let ty = 0;
    let drag = null;
    let suppressNextClick = false;
    const DRAG_THRESHOLD = 5;

    const getBounds = (s) => {
      const sw = slideEl.clientWidth || 1;
      const sh = slideEl.clientHeight || 1;
      const bw = photoBox.offsetWidth || image.offsetWidth || sw;
      const bh = photoBox.offsetHeight || image.offsetHeight || sh;
      return {
        sw,
        sh,
        bw,
        bh,
        maxX: Math.max(0, (bw * s - sw) / 2),
        maxY: Math.max(0, (bh * s - sh) / 2),
      };
    };

    const clamp = (n, bound) => Math.max(-bound, Math.min(bound, n));

    const paint = ({ animate = false, panning = false } = {}) => {
      const b = getBounds(scale);
      if (scale <= 1.001) {
        scale = 1;
        tx = 0;
        ty = 0;
      } else {
        tx = clamp(tx, b.maxX);
        ty = clamp(ty, b.maxY);
      }
      if (animate && !prefersReducedMotion()) {
        photoBox.removeAttribute('data-interacting');
      } else {
        photoBox.setAttribute('data-interacting', '1');
      }
      photoBox.style.transformOrigin = '50% 50%';
      photoBox.style.transform =
        scale === 1 ? 'translate3d(0px, 0px, 0px) scale(1)' : `translate3d(${tx}px, ${ty}px, 0px) scale(${scale})`;
      if (scale > 1) {
        photoBox.dataset.zoom = panning ? 'panning' : 'zoomed';
      } else {
        delete photoBox.dataset.zoom;
      }
    };

    const setZoom = (nextScale, event, { animate = false } = {}) => {
      const clamped = Math.max(1, Math.min(6, nextScale));
      const wasZoomed = scale > 1;
      if (clamped <= 1.01) {
        scale = 1;
        tx = 0;
        ty = 0;
        paint({ animate });
        return;
      }
      const rect = slideEl.getBoundingClientRect();
      const factor = clamped / scale;
      const cx = event ? event.clientX - rect.left - rect.width / 2 : 0;
      const cy = event ? event.clientY - rect.top - rect.height / 2 : 0;
      tx = tx * factor + cx * (1 - factor);
      ty = ty * factor + cy * (1 - factor);
      scale = clamped;
      paint({ animate });
      if (!wasZoomed && typeof onZoomIn === 'function') onZoomIn();
    };

    const computeClickScale = () => {
      const r = image.getBoundingClientRect();
      if (image.naturalWidth > 0 && r.width > 0) {
        const natRatio = Math.max(image.naturalWidth / r.width, image.naturalHeight / r.height);
        return Math.max(2, Math.min(3.5, natRatio > 1.35 ? natRatio : 2.2));
      }
      return 2.2;
    };

    let lastDragEndAt = 0;
    image.draggable = false;
    image.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.button !== 0) return;
      if (scale <= 1) {
        drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, baseX: tx, baseY: ty, moved: false, canPan: false };
        return;
      }
      e.preventDefault();
      try {
        image.setPointerCapture(e.pointerId);
      } catch (_) {}
      drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, baseX: tx, baseY: ty, moved: false, canPan: true };
    });

    image.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        drag.moved = true;
      }
      if (!drag.canPan || !drag.moved) return;
      tx = drag.baseX + dx;
      ty = drag.baseY + dy;
      paint({ animate: false, panning: true });
    });

    const endDrag = (e) => {
      if (!drag || (e && e.pointerId !== undefined && drag.id !== e.pointerId)) return;
      const wasMoved = drag.moved;
      const wasPanning = drag.canPan && drag.moved;
      drag = null;
      if (wasPanning) paint({ animate: false, panning: false });
      if (wasMoved) {
        suppressNextClick = true;
        lastDragEndAt = Date.now();
      }
    };

    image.addEventListener('pointerup', endDrag);
    image.addEventListener('pointercancel', endDrag);
    image.addEventListener('lostpointercapture', () => {
      if (drag) {
        if (drag.canPan && drag.moved) {
          paint({ animate: false, panning: false });
          lastDragEndAt = Date.now();
        }
        drag = null;
      }
    });

    image.addEventListener('click', (e) => {
      e.stopPropagation();
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (scale > 1) {
        setZoom(1, e, { animate: true });
      } else {
        setZoom(computeClickScale(), e, { animate: true });
      }
    });

    return {
      zoomBy: (ratio, event) => {
        if (ratio === 0) setZoom(1, event, { animate: true });
        else setZoom(scale * ratio, event, { animate: false });
      },
      reset: (animate = false) => setZoom(1, null, { animate }),
      reclamp: () => {
        if (scale > 1) paint({ animate: false });
      },
      isZoomed: () => scale > 1,
      wasRecentDrag: () => Date.now() - lastDragEndAt < 250,
    };
  }

  function createSplitLightbox({ store, media, actions, cardRenderer, translationCtrl = null, onPinChange }) {
    let overlay = null;
    let opener = null;
    let pinnedEntryKey = '';
    let currentEntryKey = '';
    let currentTweetIdOverride = '';
    let currentMediaIdx = 0;
    let loadSeq = 0;
    let activeVideo = null;
    let unsubStore = null;
    let keyHandler = null;
    let resizeHandler = null;
    let sideHidden = false;
    let slideZoomers = [];
    let slideOrigUpgraders = [];
    let slideHiLoaders = [];
    let replyPreview = null; // { el, zoomer, openerBtn, wasVideoPlaying }
    let renderedTweetKey = '';
    let sessionCleanups = [];
    const flushSessionCleanups = () => {
      for (let i = 0; i < sessionCleanups.length; i++) {
        try {
          sessionCleanups[i]();
        } catch (_) {}
      }
      sessionCleanups = [];
    };

    const resolveMediaTweetForEntry = (entry, overrideTid = '') => {
      if (!entry) return null;
      if (overrideTid) {
        const ot = store.getTweet(overrideTid);
        if (![entry.tweetId, ...(entry.threadTweetIds || [])].includes(overrideTid)) return null;
        return canShowTweet(ot) && ot.media?.length ? ot : null;
      }
      const primary = entry.tweetId ? store.getTweet(entry.tweetId) : null;
      if (canShowTweet(primary) && primary.media?.length) return primary;
      if (entry.mediaTweetId) {
        const mt = store.getTweet(entry.mediaTweetId);
        if (canShowTweet(mt) && mt.media?.length) return mt;
      }
      if (Array.isArray(entry.threadTweetIds)) {
        for (let i = 0; i < entry.threadTweetIds.length; i++) {
          const st = store.getTweet(entry.threadTweetIds[i]);
          if (canShowTweet(st) && st.media?.length) return st;
        }
      }
      return null;
    };

    const getCurrentContext = () => {
      const entry = store.getEntry(currentEntryKey);
      const tweet = resolveMediaTweetForEntry(entry, currentTweetIdOverride);
      const list = tweet && Array.isArray(tweet.media) ? tweet.media : [];
      const idx = Math.max(0, Math.min(currentMediaIdx, Math.max(0, list.length - 1)));
      const m = list[idx] || null;
      return { entry, tweet, list, m, idx };
    };

    const getActiveZoomer = () => (replyPreview ? replyPreview.zoomer : slideZoomers[currentMediaIdx] || null);

    const closeReplyMediaPreview = ({ restoreFocus = true } = {}) => {
      const rp = replyPreview;
      replyPreview = null;
      if (rp?.el) rp.el.remove();
      if (rp?.wasVideoPlaying && activeVideo && activeVideo.isConnected) {
        media.playVideo(activeVideo, { source: 'lightbox' });
      }
      if (restoreFocus && rp?.openerBtn?.isConnected) {
        rp.openerBtn.focus({ preventScroll: true });
      }
    };

    const syncAllActionBars = () => {
      if (overlay && currentTweetIdOverride) {
        cardRenderer.syncActionButtons(overlay, currentTweetIdOverride);
      }
    };

    const buildLightboxActionBar = (tweet, { variant = 'bottom', mediaIndex = 0 } = {}) => {
      const hiddenBtns = (state.config && state.config.hiddenTweetButtons) || {};
      const icons = isNewXWebFrontend() ? NEW_X_TWEET_ICONS : CLASSIC_X_TWEET_ICONS;
      const actBar = document.createElement('div');
      actBar.className = 'xenh-mc-actions';
      actBar.setAttribute('role', 'group');

      const navigateAndClose = (path, opts) => {
        close({ immediate: true, navigateBack: false });
        actions.navigateSpa(path, opts);
      };

      const appendSlot = (tbtnKey, btn) => {
        const slot = document.createElement('div');
        slot.className = 'xenh-mc-act-slot';
        slot.setAttribute('data-xenh-tbtn', tbtnKey);
        slot.appendChild(btn);
        actBar.appendChild(slot);
      };

      if (!hiddenBtns.reply) {
        const replyBtn = document.createElement('button');
        replyBtn.type = 'button';
        replyBtn.className = 'xenh-mc-act has-count';
        replyBtn.setAttribute('data-xenh-mc-act', 'reply');
        replyBtn.setAttribute('aria-label', t('masonry_reply'));
        replyBtn.setAttribute('data-xenh-tip', t('masonry_reply'));
        const rIco = document.createElement('span');
        rIco.className = 'xenh-mc-act-ico';
        rIco.dataset.iconSize = '20px';
        rIco.appendChild(createSvgIcon(icons.reply, '20px'));
        const rCnt = document.createElement('span');
        rCnt.className = 'xenh-mc-act-cnt';
        rCnt.textContent = formatCompactNumber(tweet.replyCount);
        replyBtn.append(rIco, rCnt);
        replyBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const compInputEl = overlay && overlay.querySelector('.xenh-mlb-composer-input');
          if (compInputEl && getLoggedInUserId()) {
            if (sideHidden) {
              sideHidden = false;
              syncSideToggleBtn();
            }
            compInputEl.focus();
            compInputEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            return;
          }
          close({ immediate: true, navigateBack: false });
          actions.reply(tweet);
        });
        appendSlot('reply', replyBtn);
      }

      if (!hiddenBtns.retweet) {
        const rtBtn = document.createElement('button');
        rtBtn.type = 'button';
        const myUid = getLoggedInUserId();
        const myHandle = getLoggedInHandle();
        const isSelfPost =
          (myUid && tweet.authorId && tweet.authorId === myUid) ||
          (myHandle && tweet.authorHandle && tweet.authorHandle.toLowerCase() === myHandle);
        const repostBlocked = Boolean(tweet.authorProtected && !isSelfPost);
        rtBtn.className = 'xenh-mc-act has-count is-retweet';
        rtBtn.setAttribute('data-xenh-mc-act', 'retweet');
        rtBtn.setAttribute('aria-haspopup', 'menu');
        rtBtn.setAttribute('aria-expanded', 'false');
        if (repostBlocked) {
          rtBtn.disabled = true;
          rtBtn.setAttribute('aria-disabled', 'true');
        }
        const rtIco = document.createElement('span');
        rtIco.className = 'xenh-mc-act-ico';
        rtIco.dataset.iconSize = '20px';
        rtIco.appendChild(createSvgIcon(icons.retweet, '20px'));
        const rtCnt = document.createElement('span');
        rtCnt.className = 'xenh-mc-act-cnt';
        rtBtn.append(rtIco, rtCnt);
        rtBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (repostBlocked) return;
          hideHoverTooltip();
          const curV = store.getViewer(tweet.id);
          const isRted = Boolean(curV && curV.retweeted);
          actions.openPopover(rtBtn, [
            {
              icon: ICONS.retweet,
              label: isRted ? t('masonry_unrepost') : t('likes_repost_btn'),
              active: isRted,
              onSelect: () => actions.toggleRetweet(tweet.id),
            },
            {
              icon: ICONS.xwebEditPlus,
              label: t('masonry_quote_post'),
              onSelect: () => actions.quote(tweet, { navigate: navigateAndClose }),
            },
            {
              icon: ICONS.externalLink,
              label: t('likes_view_post'),
              onSelect: () => navigateAndClose(tweet.tweetPath),
            },
          ]);
        });
        appendSlot('retweet', rtBtn);
      }

      if (!hiddenBtns.like) {
        const likeBtn = document.createElement('button');
        likeBtn.type = 'button';
        likeBtn.className = 'xenh-mc-act has-count is-like';
        likeBtn.setAttribute('data-xenh-mc-act', 'like');
        const likeIco = document.createElement('span');
        likeIco.className = 'xenh-mc-act-ico';
        likeIco.dataset.iconSize = '20px';
        const likeCnt = document.createElement('span');
        likeCnt.className = 'xenh-mc-act-cnt';
        likeBtn.append(likeIco, likeCnt);
        likeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          actions.toggleLike(tweet.id);
        });
        appendSlot('like', likeBtn);
      }

      if (variant === 'bottom') {
        if (!hiddenBtns.views && tweet.viewsCount > 0) {
          const viewsBtn = document.createElement('button');
          viewsBtn.type = 'button';
          viewsBtn.className = 'xenh-mc-act has-count';
          viewsBtn.setAttribute('data-xenh-mc-act', 'views');
          viewsBtn.setAttribute('aria-label', t('likes_views_btn'));
          viewsBtn.setAttribute('data-xenh-tip', t('likes_views_btn'));
          const vIco = document.createElement('span');
          vIco.className = 'xenh-mc-act-ico';
          vIco.dataset.iconSize = '20px';
          vIco.appendChild(createSvgIcon(icons.views, '20px'));
          const vCnt = document.createElement('span');
          vCnt.className = 'xenh-mc-act-cnt';
          vCnt.textContent = formatCompactNumber(tweet.viewsCount);
          viewsBtn.append(vIco, vCnt);
          viewsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (tweet.tweetPath) {
              navigateAndClose(`${tweet.tweetPath}/analytics`);
            }
          });
          appendSlot('views', viewsBtn);
        }
      } else if (!hiddenBtns.bookmark) {
        const bmBtn = document.createElement('button');
        bmBtn.type = 'button';
        bmBtn.className = 'xenh-mc-act has-count';
        bmBtn.setAttribute('data-xenh-mc-act', 'bookmark');
        const bmIco = document.createElement('span');
        bmIco.className = 'xenh-mc-act-ico';
        bmIco.dataset.iconSize = '20px';
        const bmCnt = document.createElement('span');
        bmCnt.className = 'xenh-mc-act-cnt';
        bmBtn.append(bmIco, bmCnt);
        bmBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          actions.toggleBookmark(tweet.id);
        });
        appendSlot('bookmark', bmBtn);
      }

      const actRight = document.createElement('div');
      actRight.className = 'xenh-mc-act-right';

      if (!hiddenBtns.share) {
        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'xenh-mc-act is-icon-only';
        shareBtn.setAttribute('data-xenh-tbtn', 'share');
        shareBtn.setAttribute('aria-haspopup', 'menu');
        shareBtn.setAttribute('aria-expanded', 'false');
        shareBtn.setAttribute('aria-label', t('tbtn_share'));
        shareBtn.setAttribute('data-xenh-tip', t('tbtn_share'));
        shareBtn.appendChild(createSvgIcon(icons.share, '20px'));
        shareBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          hideHoverTooltip();
          actions.openPopover(
            shareBtn,
            actions.buildShareMenuItems(tweet, { navigate: navigateAndClose, mediaIndex: currentMediaIdx }),
            { align: 'end' }
          );
        });
        actRight.appendChild(shareBtn);
      }

      if (variant === 'bottom') {
        if (state.config.enableCopyBtn) {
          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'xenh-mc-act is-icon-only';
          copyBtn.setAttribute('aria-label', t('copy_tweet_link'));
          copyBtn.setAttribute('data-xenh-tip', t('copy_tweet_link'));
          copyBtn.appendChild(createSvgIcon(ICONS.link, '20px'));
          copyBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const ok = await actions.copyTweetLink(tweet);
            if (ok) {
              copyBtn.classList.add('is-done');
              copyBtn.replaceChildren(createSvgIcon(ICONS.check, '20px'));
              setTimeout(() => {
                if (!copyBtn.isConnected) return;
                copyBtn.classList.remove('is-done');
                copyBtn.replaceChildren(createSvgIcon(ICONS.link, '20px'));
              }, 1400);
            }
          });
          actRight.appendChild(copyBtn);
        }

        if (state.config.enableMediaDownloadBtn && canShowTweet(tweet) && tweet.media.length > 0) {
          const getCurBundle = () => actions.buildDownloadBundle(tweet, currentMediaIdx);
          const initialBundle = actions.buildDownloadBundle(tweet, mediaIndex);
          if (initialBundle) {
            const dlBtn = document.createElement('button');
            dlBtn.type = 'button';
            dlBtn.className = 'xenh-mc-act is-icon-only xenh-mlb-dl-btn';
            dlBtn.setAttribute('data-xenh-lightbox-btn', '1');
            applyDownloadButtonIdleState(dlBtn, initialBundle, '20px');
            dlBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              if (dlBtn._xenhSuppressNextClick) {
                dlBtn._xenhSuppressNextClick = false;
                return;
              }
              dlBtn._xenhCapsuleSuppressedUntilLeave = true;
              hideHoverTooltip();
              hideDownloadCapsule(true);
              if (dlBtn.classList.contains('xenh-busy')) return;
              const bundle = getCurBundle();
              if (bundle) runMediaDownload(dlBtn, bundle, '20px');
            });
            attachDownloadButtonStitchTriggers(dlBtn, { getBundle: getCurBundle, svgWidth: '20px' });
            actRight.appendChild(dlBtn);
          }
        }
      }

      if (actRight.childNodes.length > 0) actBar.appendChild(actRight);
      return actBar;
    };

    const syncSideToggleBtn = () => {
      if (!overlay) return;
      overlay.classList.toggle('is-side-hidden', sideHidden);
      const toggleBtn = overlay.querySelector('.xenh-mlb-toggle-side');
      if (!toggleBtn) return;
      const tip = sideHidden ? t('masonry_lb_show_post') : t('masonry_lb_hide_post');
      toggleBtn.setAttribute('aria-label', tip);
      toggleBtn.setAttribute('data-xenh-tip', tip);
      toggleBtn.setAttribute('aria-expanded', String(!sideHidden));
      toggleBtn.replaceChildren(createSvgIcon(sideHidden ? ICONS.lbShowPost : ICONS.lbHidePost, '20px'));
      requestAnimationFrame(() => {
        const z = getActiveZoomer();
        if (z) z.reclamp();
      });
    };

    const mountActiveSlideVideo = (tweet, list, idx) => {
      if (activeVideo) {
        media.releaseLightbox(activeVideo, true);
        activeVideo = null;
      }
      const m = list[idx];
      if (!overlay || !m) return;
      const slides = overlay.querySelectorAll('.xenh-mlb-slide');
      const activeSlide = slides[idx];
      if (!activeSlide) return;

      if ((m.type === 'video' || m.type === 'animated_gif') && m.videoUrl) {
        activeSlide.replaceChildren();
        const playUrl = state.config.forceMaxMediaQuality ? m.videoUrl : m.balancedVideoUrl || m.videoUrl;
        const video = createInlineLikesVideoPlayer(m, {
          container: activeSlide,
          compact: false,
          extraWrapClass: 'xenh-mlb-vplayer',
          extraVideoClass: 'xenh-masonry-video',
          posterLoading: 'eager',
          posterFallback: m.displayUrl || '',
          controller: {
            attach: (v) => media.attachSource(v),
            play: (v) => media.playVideo(v, { source: 'lightbox' }),
            pause: (v, opts) => media.pauseVideo(v, opts),
            isAttached: (v) => media.isAttached(v),
            getSavedTime: (v) => media.getSavedTime(v),
            setPendingRestoreTime: (v, tSec) => media.setPendingRestoreTime(v, tSec),
            syncAllMuteState: (muted) => media.syncAllMuteState(muted),
            onReset: (v) => media.notifyMediaReset(v),
          },
        });
        const wrap = markMasonryOwn(video._xenhWrap);
        const pState = getInlineLikesPlayerState(video);
        activeVideo = video;
        media.register(video, {
          src: playUrl,
          isGif: m.type === 'animated_gif',
          wrap,
          entryKey: currentEntryKey,
          onSyncUi: pState && typeof pState.syncUi === 'function' ? pState.syncUi : null,
        });
        media.acquireLightbox(video);
      } else {
        media.acquireLightbox(null);
      }
    };

    const syncSlidePosition = ({ animate = true } = {}) => {
      if (!overlay) return;
      const { tweet, list, idx } = getCurrentContext();
      if (!tweet || !list.length) return;
      currentMediaIdx = idx;

      for (let i = 0; i < slideZoomers.length; i++) {
        if (i !== idx && slideZoomers[i]) slideZoomers[i].reset(false);
      }

      const track = overlay.querySelector('.xenh-mlb-track');
      if (track) {
        track.classList.toggle('is-animated', Boolean(animate) && !prefersReducedMotion());
        track.style.transform = `translate3d(${-idx * 100}%, 0, 0)`;
      }

      const prevBtn = overlay.querySelector('.xenh-mlb-nav.is-prev');
      const nextBtn = overlay.querySelector('.xenh-mlb-nav.is-next');
      if (prevBtn) prevBtn.classList.toggle('is-hidden', idx <= 0);
      if (nextBtn) nextBtn.classList.toggle('is-hidden', idx >= list.length - 1);

      // Update download button state for the newly active slide
      const dlBtn = overlay.querySelector('.xenh-mlb-dl-btn');
      if (dlBtn) {
        if (dlBtn._xenhResetTimer) {
          clearTimeout(dlBtn._xenhResetTimer);
          dlBtn._xenhResetTimer = 0;
        }
        dlBtn._xenhDlRunToken = '';
        dlBtn.classList.remove('xenh-downloaded');
        const bundle = actions.buildDownloadBundle(tweet, idx);
        if (bundle) applyDownloadButtonIdleState(dlBtn, bundle, '20px');
      }

      // Load high-res image on demand for active slide + low-priority adjacent slides
      if (typeof slideHiLoaders[idx] === 'function') slideHiLoaders[idx]();
      if (typeof slideHiLoaders[idx + 1] === 'function') {
        const nextLoader = slideHiLoaders[idx + 1];
        setTimeout(() => { if (overlay && currentMediaIdx === idx) nextLoader(); }, 180);
      }
      if (typeof slideHiLoaders[idx - 1] === 'function') {
        const prevLoader = slideHiLoaders[idx - 1];
        setTimeout(() => { if (overlay && currentMediaIdx === idx) prevLoader(); }, 320);
      }

      mountActiveSlideVideo(tweet, list, idx);
    };

    const step = (dir) => {
      const { list } = getCurrentContext();
      const nextIdx = currentMediaIdx + dir;
      if (nextIdx < 0 || nextIdx >= list.length) return;
      currentMediaIdx = nextIdx;
      syncSlidePosition({ animate: true });
    };

    const close = ({ immediate = false, navigateBack = true } = {}) => {
      if (!overlay) return;
      ++loadSeq;
      closeReplyMediaPreview({ restoreFocus: false });
      slideZoomers = [];
      slideOrigUpgraders = [];
      slideHiLoaders = [];
      renderedTweetKey = '';
      if (pinnedEntryKey) {
        onPinChange?.(pinnedEntryKey, 'lightbox', false);
        pinnedEntryKey = '';
      }
      actions.closePopover();
      hideHoverTooltip();
      hideDownloadCapsule(true);
      if (activeVideo) {
        media.releaseLightbox(activeVideo);
        activeVideo = null;
      } else {
        media.releaseLightbox(null);
      }
      if (keyHandler) {
        window.removeEventListener('keydown', keyHandler, true);
        keyHandler = null;
      }
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler);
        resizeHandler = null;
      }
      if (unsubStore) {
        unsubStore();
        unsubStore = null;
      }
      flushSessionCleanups();
      const targetOverlay = overlay;
      overlay = null;
      targetOverlay.inert = true;
      if (!immediate) targetOverlay.style.pointerEvents = 'none';
      dismissOverlayWithMotion(targetOverlay, { immediate, durationMs: 130 });
      if (navigateBack && opener?.isConnected) opener.focus({ preventScroll: true });
      opener = null;
    };

    const renderSession = () => {
      if (!overlay) return;
      const { entry, tweet, list, idx } = getCurrentContext();
      if (!tweet || !list.length) {
        close({ immediate: true, navigateBack: false });
        return;
      }
      const tweetSig = `${currentEntryKey}|${tweet.id}`;
      if (renderedTweetKey === tweetSig) {
        syncSlidePosition({ animate: false });
        syncAllActionBars();
        return;
      }
      renderedTweetKey = tweetSig;
      const seq = ++loadSeq;
      const sessionAccountUid = String((store && typeof store.getAccountUid === 'function' && store.getAccountUid()) || getLoggedInUserId() || '');
      const sessionAccountGen =
        typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
          ? state.accountSwitchGeneration
          : 0;
      const assertSessionAccount = () => {
        const curStoreUid = store && typeof store.getAccountUid === 'function' ? String(store.getAccountUid() || '') : '';
        if (
          !sessionAccountUid ||
          !isWriteAccountStillActive(sessionAccountUid, sessionAccountGen) ||
          (curStoreUid && curStoreUid !== sessionAccountUid)
        ) {
          showToast(t('err_acct_switched'));
          return false;
        }
        return true;
      };
      if (activeVideo) {
        media.releaseLightbox(activeVideo, true);
        activeVideo = null;
      }

      const carousel = overlay.querySelector('.xenh-mlb-carousel');
      const bottomInner = overlay.querySelector('.xenh-mlb-bottom-inner');
      const side = overlay.querySelector('.xenh-mlb-side');
      if (!carousel || !bottomInner || !side) return;

      actions.closePopover();
      closeReplyMediaPreview({ restoreFocus: false });
      flushSessionCleanups();
      slideZoomers = [];
      slideOrigUpgraders = [];
      slideHiLoaders = [];

      // Build horizontal carousel slides for this tweet's media
      carousel.replaceChildren();
      const track = document.createElement('div');
      track.className = 'xenh-mlb-track';

      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const slideIdx = i;
        const slide = document.createElement('div');
        slide.className = 'xenh-mlb-slide';
        slide.setAttribute('role', 'listitem');
        slide.addEventListener('click', (e) => {
          if (e.target === slide && e.detail <= 1 && !slideZoomers[slideIdx]?.wasRecentDrag?.()) close();
        });

        if ((item.type === 'video' || item.type === 'animated_gif') && item.videoUrl) {
          // Placeholder poster until mounted as active slide
          if (item.poster || item.displayUrl) {
            const pImg = document.createElement('img');
            pImg.className = 'xenh-mlb-img';
            pImg.src = item.poster || item.displayUrl;
            pImg.alt = item.alt || '';
            slide.appendChild(pImg);
          }
          slideZoomers[i] = null;
          slideOrigUpgraders[i] = null;
          slideHiLoaders[i] = null;
        } else {
          const aspectBox = document.createElement('div');
          aspectBox.className = 'xenh-mlb-aspect';
          if (item.width > 0 && item.height > 0) {
            aspectBox.classList.add('has-ratio');
            aspectBox.style.setProperty('--mlb-ar', String(item.width / item.height));
          }

          const photoBox = document.createElement('div');
          photoBox.className = 'xenh-mlb-photo-box';

          const img = document.createElement('img');
          img.className = 'xenh-mlb-img';
          img.alt = item.alt || '';
          img.decoding = 'async';

          let upgradedOrig = false;
          const upgradeToOrig = () => {
            if (upgradedOrig || !item.origUrl || item.hlsOnly) return;
            upgradedOrig = true;
            if (img.src === item.origUrl) return;
            const full = new Image();
            full.decoding = 'async';
            full.src = item.origUrl;
            full.decode().then(() => {
              if (seq !== loadSeq || !img.isConnected) return;
              img.src = full.src;
            }).catch(() => {
              if (seq === loadSeq) upgradedOrig = false;
            });
          };
          slideOrigUpgraders[i] = upgradeToOrig;

          const wantOrig = Boolean(state.config.forceMaxMediaQuality && item.origUrl && !item.hlsOnly);
          const fastSrc = item.poster || item.displayUrl || item.origUrl;
          const targetHi = wantOrig ? item.origUrl : item.displayUrl || item.origUrl;
          if (wantOrig && fastSrc === item.origUrl) upgradedOrig = true;

          // Bounded candidate fallback list so broken images never ping-pong endlessly
          const fallbacks = [];
          for (const cand of [fastSrc, item.displayUrl, item.poster, item.origUrl]) {
            if (cand && !fallbacks.includes(cand)) fallbacks.push(cand);
          }
          let fallbackIdx = 0;

          img.onload = () => {
            if (seq !== loadSeq || !img.isConnected) return;
            if (img.naturalWidth > 0 && img.naturalHeight > 0 && !aspectBox.classList.contains('has-ratio')) {
              aspectBox.classList.add('has-ratio');
              aspectBox.style.setProperty('--mlb-ar', String(img.naturalWidth / img.naturalHeight));
            }
          };
          img.onerror = () => {
            if (seq !== loadSeq || !img.isConnected) return;
            fallbackIdx++;
            if (fallbackIdx < fallbacks.length) {
              img.src = fallbacks[fallbackIdx];
            } else {
              img.onerror = null;
            }
          };
          img.src = fastSrc;

          let hiStarted = false;
          slideHiLoaders[i] = () => {
            if (hiStarted || !targetHi || targetHi === fastSrc || upgradedOrig) return;
            hiStarted = true;
            const hiLoader = new Image();
            hiLoader.decoding = 'async';
            hiLoader.src = targetHi;
            hiLoader.decode().then(() => {
              if (seq !== loadSeq || !img.isConnected) return;
              if (upgradedOrig && !wantOrig) return;
              if (wantOrig) upgradedOrig = true;
              img.src = targetHi;
            }).catch(() => {});
          };

          slideZoomers[i] = bindNativePhotoZoom(slide, photoBox, img, {
            onZoomIn: upgradeToOrig,
          });

          photoBox.appendChild(img);
          aspectBox.appendChild(photoBox);
          slide.appendChild(aspectBox);
        }

        track.appendChild(slide);
      }
      carousel.appendChild(track);

      // Prev / Next arrow buttons (only when tweet has multiple media items, 1:1 native X)
      if (list.length > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'xenh-mlb-circle-btn xenh-mlb-nav is-prev';
        prevBtn.setAttribute('aria-label', t('likes_prev_img'));
        prevBtn.appendChild(createSvgIcon(ICONS.lbArrowLeft, '20px'));
        prevBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          step(-1);
        });
        carousel.appendChild(prevBtn);

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'xenh-mlb-circle-btn xenh-mlb-nav is-next';
        nextBtn.setAttribute('aria-label', t('likes_next_img'));
        nextBtn.appendChild(createSvgIcon(ICONS.lbArrowRight, '20px'));
        nextBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          step(1);
        });
        carousel.appendChild(nextBtn);
      }

      // Bottom engagement bar inside left stage
      bottomInner.replaceChildren(buildLightboxActionBar(tweet, { variant: 'bottom', mediaIndex: idx }));

      // Right sidebar (1:1 native X post panel)
      side.replaceChildren();
      const navigateAndClose = (path, opts) => {
        close({ immediate: true, navigateBack: false });
        actions.navigateSpa(path, opts);
      };

      const postBox = markMasonryOwn(document.createElement('article'));
      postBox.className = 'xenh-mlb-post';

      // Author header (40px avatar + two-line Name/Verified + @handle + More ...)
      const authorRow = document.createElement('div');
      authorRow.className = 'xenh-mlb-author-row';
      const authorPath = tweet.authorHandle ? `/${tweet.authorHandle}` : tweet.tweetPath;

      const avLink = document.createElement('a');
      avLink.className = 'xenh-mlb-avatar-link';
      avLink.href = authorPath;
      avLink.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigateAndClose(authorPath);
      });
      if (tweet.avatar) {
        const avImg = document.createElement('img');
        avImg.src = tweet.avatar;
        avImg.alt = tweet.authorName || tweet.authorHandle || '';
        avLink.appendChild(avImg);
      }
      authorRow.appendChild(avLink);

      const authorStack = document.createElement('div');
      authorStack.className = 'xenh-mlb-author-stack';

      const nameLine = document.createElement('div');
      nameLine.className = 'xenh-mlb-name-line';
      const nameA = document.createElement('a');
      nameA.className = 'xenh-mlb-name';
      nameA.href = authorPath;
      nameA.textContent = tweet.authorName || tweet.authorHandle || '';
      nameA.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigateAndClose(authorPath);
      });
      nameLine.appendChild(nameA);
      if (tweet.verified) {
        const vSvg = createSvgIcon(ICONS.verified, '16px');
        vSvg.style.color =
          tweet.verifiedType === 'Business' ? 'rgb(226, 183, 25)' : 'rgb(29, 155, 240)';
        vSvg.style.flexShrink = '0';
        nameLine.appendChild(vSvg);
      }
      authorStack.appendChild(nameLine);

      if (tweet.authorHandle) {
        const handleA = document.createElement('a');
        handleA.className = 'xenh-mlb-handle';
        handleA.href = authorPath;
        handleA.textContent = `@${tweet.authorHandle}`;
        handleA.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          navigateAndClose(authorPath);
        });
        authorStack.appendChild(handleA);
      }
      authorRow.appendChild(authorStack);

      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'xenh-mlb-more-btn';
      moreBtn.setAttribute('aria-haspopup', 'menu');
      moreBtn.setAttribute('aria-expanded', 'false');
      moreBtn.setAttribute('aria-label', t('masonry_more_btn'));
      moreBtn.setAttribute('data-xenh-tip', t('masonry_more_btn'));
      moreBtn.appendChild(createSvgIcon(ICONS.moreDots, '18.75px'));
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideHoverTooltip();
        const curM = list[currentMediaIdx];
        const extraItems = [];
        if (curM && curM.type === 'photo' && curM.origUrl && !curM.hlsOnly) {
          extraItems.push({
            icon: ICONS.mediaPhoto,
            label: t('masonry_lb_view_orig'),
            onSelect: () => {
              const up = slideOrigUpgraders[currentMediaIdx];
              if (up) up();
              if (isSafeHttpUrl(curM.origUrl)) {
                window.open(curM.origUrl, '_blank', 'noopener,noreferrer');
              }
            },
          });
        }
        actions.openPopover(
          moreBtn,
          actions.buildMoreMenuItems(tweet, {
            navigate: navigateAndClose,
            extraItems,
            accountUid: sessionAccountUid,
            accountGen: sessionAccountGen,
          }),
          { align: 'end' }
        );
      });
      authorRow.appendChild(moreBtn);
      postBox.appendChild(authorRow);

      // Post body text (17px / 24px)
      if (tweet.text) {
        const focalTb = cardRenderer.buildTweetTextBlock({
          tweet,
          variant: 'lightbox',
          entryKey: currentEntryKey,
          navigate: navigateAndClose,
        });
        if (focalTb) {
          sessionCleanups.push(focalTb.destroy);
          postBox.appendChild(focalTb.el);
        }
      }

      // Poll card
      if (tweet.poll && typeof cardRenderer.buildPollCard === 'function') {
        const lbPoll = cardRenderer.buildPollCard(tweet);
        if (lbPoll) {
          if (typeof lbPoll._xenhDestroy === 'function') sessionCleanups.push(lbPoll._xenhDestroy);
          postBox.appendChild(lbPoll);
        }
      }

      // Quoted tweet
      if (canShowTweet(tweet.quoted)) {
        postBox.appendChild(
          cardRenderer.buildQuote(tweet, navigateAndClose, true, {
            entryKey: currentEntryKey,
            registerTextBlock: (tb) => tb && sessionCleanups.push(tb.destroy),
            registerCleanup: (fn) => typeof fn === 'function' && sessionCleanups.push(fn),
          })
        );
      }

      // Community Note
      if (tweet.communityNote && typeof cardRenderer.buildCommunityNoteBox === 'function') {
        const lbCn = cardRenderer.buildCommunityNoteBox(tweet, navigateAndClose);
        if (lbCn) postBox.appendChild(lbCn);
      }

      // Link card
      if (tweet.card && tweet.card.url && isSafeHttpUrl(tweet.card.url)) {
        const lc = document.createElement('a');
        lc.className = 'xenh-mc-linkcard';
        lc.href = tweet.card.url;
        lc.target = '_blank';
        lc.rel = 'noopener noreferrer';
        const cardImg = tweet.card.imgUrl || tweet.card.thumb || '';
        if (cardImg && isSafeHttpUrl(cardImg)) {
          const limg = document.createElement('img');
          limg.className = 'xenh-mc-linkcard-img';
          limg.src = cardImg;
          limg.alt = '';
          lc.appendChild(limg);
        }
        const lbody = document.createElement('div');
        lbody.className = 'xenh-mc-linkcard-body';
        if (tweet.card.domain) {
          const dom = document.createElement('div');
          dom.className = 'xenh-mc-linkcard-domain';
          dom.textContent = tweet.card.domain;
          lbody.appendChild(dom);
        }
        if (tweet.card.title) {
          const ttl = document.createElement('div');
          ttl.className = 'xenh-mc-linkcard-title';
          ttl.textContent = tweet.card.title;
          lbody.appendChild(ttl);
        }
        lc.appendChild(lbody);
        postBox.appendChild(lc);
      }

      // Timestamp + Views line (16:40 · 2027年1月1日 · 2.7万 浏览)
      const tsText = formatNativePostTimestamp(tweet.createdAt);
      if (tsText || tweet.viewsCount > 0) {
        const metaRow = document.createElement('div');
        metaRow.className = 'xenh-mlb-meta';
        if (tsText) {
          const timeA = document.createElement('a');
          timeA.className = 'xenh-mlb-meta-link';
          timeA.href = tweet.tweetPath;
          timeA.textContent = tsText;
          timeA.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            navigateAndClose(tweet.tweetPath);
          });
          metaRow.appendChild(timeA);
        }
        if (tweet.viewsCount > 0) {
          if (tsText) {
            const dot = document.createElement('span');
            dot.textContent = '·';
            metaRow.appendChild(dot);
          }
          const viewsA = document.createElement('a');
          viewsA.className = 'xenh-mlb-views-link';
          viewsA.href = `${tweet.tweetPath}/analytics`;
          const vNum = document.createElement('span');
          vNum.className = 'xenh-mlb-views-num';
          vNum.textContent = formatLightboxViewsCount(tweet.viewsCount);
          const vUnit = document.createElement('span');
          vUnit.textContent = t('masonry_lb_views_unit');
          viewsA.append(vNum, vUnit);
          viewsA.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            navigateAndClose(`${tweet.tweetPath}/analytics`);
          });
          metaRow.appendChild(viewsA);
        }
        postBox.appendChild(metaRow);
      }

      // Sidebar focal action bar (Reply / Repost / Like / Bookmark / Share)
      const sideActWrap = document.createElement('div');
      sideActWrap.className = 'xenh-mlb-side-actions';
      sideActWrap.appendChild(buildLightboxActionBar(tweet, { variant: 'sidebar', mediaIndex: idx }));
      postBox.appendChild(sideActWrap);

      // Sort replies dropdown ("相关 ⌄" / "最近" / "喜欢") + "查看引用" link (1:1 native X)
      let rankingMode = 'Relevance';
      const sortRow = document.createElement('div');
      sortRow.className = 'xenh-mlb-sort-row';
      const sortBtn = document.createElement('button');
      sortBtn.type = 'button';
      sortBtn.className = 'xenh-mlb-sort-btn';
      sortBtn.setAttribute('aria-haspopup', 'menu');
      sortBtn.setAttribute('aria-expanded', 'false');
      const sortLabelEl = document.createElement('span');
      const getSortLabel = (mode) =>
        mode === 'Recency'
          ? t('masonry_lb_sort_recent')
          : mode === 'Likes'
            ? t('masonry_lb_sort_likes')
            : t('masonry_lb_sort_relevant');
      sortLabelEl.textContent = getSortLabel(rankingMode);
      sortBtn.append(sortLabelEl, createSvgIcon(ICONS.chevronDown, '16px'));
      sortRow.appendChild(sortBtn);

      const quotesLink = document.createElement('a');
      quotesLink.className = 'xenh-mlb-quotes-link';
      quotesLink.href = `${tweet.tweetPath}/quotes`;
      quotesLink.textContent = t('masonry_lb_view_quotes');
      quotesLink.style.display = tweet.quoteCount > 0 ? '' : 'none';
      quotesLink.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigateAndClose(`${tweet.tweetPath}/quotes`);
      });
      sortRow.appendChild(quotesLink);
      postBox.appendChild(sortRow);

      side.appendChild(postBox);

      // Real Inline Reply Composer ("发布你的回复" + live CreateTweet posting)
      let replyTarget = { id: tweet.id, handle: tweet.authorHandle };
      const composer = document.createElement('div');
      composer.className = 'xenh-mlb-composer';

      const replyTargetRow = document.createElement('div');
      replyTargetRow.className = 'xenh-mlb-reply-target';
      replyTargetRow.style.display = 'none';
      const replyTargetTxt = document.createElement('span');
      const replyTargetCancel = document.createElement('button');
      replyTargetCancel.type = 'button';
      replyTargetCancel.className = 'xenh-mlb-reply-target-cancel';
      replyTargetCancel.setAttribute('aria-label', t('likes_close_preview'));
      replyTargetCancel.appendChild(createSvgIcon(ICONS.lbClose, '14px'));
      replyTargetCancel.addEventListener('click', () => {
        replyTarget = { id: tweet.id, handle: tweet.authorHandle };
        replyTargetRow.style.display = 'none';
      });
      replyTargetRow.append(replyTargetTxt, replyTargetCancel);
      composer.appendChild(replyTargetRow);

      const compRow = document.createElement('div');
      compRow.className = 'xenh-mlb-composer-row';
      const selfAvWrap = document.createElement('span');
      selfAvWrap.className = 'xenh-mlb-reply-av';
      const selfAvUrl = sampleLoggedInUserAvatar();
      if (selfAvUrl) {
        const sImg = document.createElement('img');
        sImg.src = selfAvUrl;
        sImg.alt = '';
        selfAvWrap.appendChild(sImg);
      } else {
        selfAvWrap.appendChild(createSvgIcon(ICONS.profile, '20px'));
      }

      const compInput = document.createElement('textarea');
      compInput.className = 'xenh-mlb-composer-input';
      compInput.rows = 1;
      compInput.placeholder = t('masonry_lb_reply_placeholder');
      compInput.setAttribute('aria-label', t('masonry_lb_reply_placeholder'));

      const compSubmit = document.createElement('button');
      compSubmit.type = 'button';
      compSubmit.className = 'xenh-mlb-reply-pill';
      compSubmit.textContent = t('masonry_reply');
      compSubmit.disabled = true;

      let replySending = false;
      const syncComposerUi = () => {
        compInput.style.height = 'auto';
        compInput.style.height = `${Math.min(160, Math.max(36, compInput.scrollHeight))}px`;
        const canSend = !replySending && compInput.value.trim().length > 0;
        compSubmit.disabled = !canSend;
        compSubmit.classList.toggle('is-ready', canSend);
      };
      compInput.addEventListener('input', syncComposerUi);

      compRow.append(selfAvWrap, compInput, compSubmit);
      composer.appendChild(compRow);
      side.appendChild(composer);

      // Live Replies Container (Conversation Threads from TweetDetail)
      const repliesBox = document.createElement('div');
      repliesBox.className = 'xenh-mlb-replies';
      side.appendChild(repliesBox);

      const icons = isNewXWebFrontend() ? NEW_X_TWEET_ICONS : CLASSIC_X_TWEET_ICONS;
      const replyThreads = [];
      const seenReplyIds = new Set([tweet.id]);
      let repliesBottomCursor = '';
      let repliesBottomCursorLabel = '';
      let repliesBottomCursorIsShowMore = false;
      let repliesLoading = false;
      let repliesError = '';
      let repliesSeq = 0;

      // Inline preview for photos inside a reply (keeps user inside lightbox with "Back to post media" pill)
      const clearReplyMediaPreview = () => closeReplyMediaPreview({ restoreFocus: true });
      const openReplyMediaPreview = (mediaItem, openerBtn = null) => {
        closeReplyMediaPreview({ restoreFocus: false });
        if (!mediaItem) return;
        const wasVideoPlaying = Boolean(activeVideo && !activeVideo.paused);
        if (wasVideoPlaying) media.pauseVideo(activeVideo, { byUser: false });

        const previewOv = document.createElement('div');
        previewOv.className = 'xenh-mlb-reply-preview-overlay';
        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'xenh-mlb-back-post-btn';
        backBtn.appendChild(createSvgIcon(ICONS.lbArrowLeft, '15px'));
        const backLbl = document.createElement('span');
        backLbl.textContent = t('masonry_lb_back_to_post');
        backBtn.appendChild(backLbl);
        backBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          clearReplyMediaPreview();
        });
        previewOv.appendChild(backBtn);

        const aspect = document.createElement('div');
        aspect.className = 'xenh-mlb-aspect';
        if (mediaItem.width > 0 && mediaItem.height > 0) {
          aspect.classList.add('has-ratio');
          aspect.style.setProperty('--mlb-ar', String(mediaItem.width / mediaItem.height));
        }
        const pBox = document.createElement('div');
        pBox.className = 'xenh-mlb-photo-box';
        const pImg = document.createElement('img');
        pImg.className = 'xenh-mlb-img';
        const repFallbacks = [];
        for (const u of [mediaItem.displayUrl, mediaItem.origUrl, mediaItem.poster]) {
          if (u && !repFallbacks.includes(u)) repFallbacks.push(u);
        }
        let repFbIdx = 0;
        pImg.onerror = () => {
          repFbIdx++;
          if (repFbIdx < repFallbacks.length) pImg.src = repFallbacks[repFbIdx];
          else pImg.onerror = null;
        };
        pImg.src = repFallbacks[0] || '';
        pImg.alt = mediaItem.alt || '';
        pImg.onload = () => {
          if (pImg.naturalWidth > 0 && pImg.naturalHeight > 0 && !aspect.classList.contains('has-ratio')) {
            aspect.classList.add('has-ratio');
            aspect.style.setProperty('--mlb-ar', String(pImg.naturalWidth / pImg.naturalHeight));
          }
        };
        const zoomer = bindNativePhotoZoom(previewOv, pBox, pImg, {
          onZoomIn: () => {
            if (mediaItem.origUrl && pImg.src !== mediaItem.origUrl) pImg.src = mediaItem.origUrl;
          },
        });
        previewOv.addEventListener('click', (e) => {
          if (e.target === previewOv && !zoomer.wasRecentDrag?.()) clearReplyMediaPreview();
        });
        pBox.appendChild(pImg);
        aspect.appendChild(pBox);
        previewOv.appendChild(aspect);
        carousel.appendChild(previewOv);
        replyPreview = { el: previewOv, zoomer, openerBtn, wasVideoPlaying };
        backBtn.focus({ preventScroll: true });
      };

      const focusReplyTo = (targetTw) => {
        if (!targetTw) return;
        replyTarget = { id: targetTw.id, handle: targetTw.authorHandle || '' };
        if (targetTw.id !== tweet.id && targetTw.authorHandle) {
          replyTargetTxt.textContent = t('masonry_lb_replying_to', { handle: targetTw.authorHandle });
          replyTargetRow.style.display = 'flex';
        } else {
          replyTargetRow.style.display = 'none';
        }
        compInput.focus();
        composer.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };

      const buildReplyItemEl = (item, hasConnectorBelow, registerCleanup = null) => {
        const rTw = item.tweet;
        const rV = item.viewer || {
          favorited: false,
          retweeted: false,
          bookmarked: false,
          favoriteCount: 0,
          retweetCount: rTw.retweetCount || 0,
          bookmarkCount: rTw.bookmarkCount || 0,
        };
        const row = markMasonryOwn(document.createElement('article'));
        row.className = `xenh-mlb-reply${hasConnectorBelow ? ' has-next' : ''}`;
        row.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (e.target.closest('a, button, .xenh-mc-quote, .xenh-mc-trans-bar, .xenh-mc-expand-btn')) return;
          const sel = window.getSelection && window.getSelection();
          if (sel && String(sel).trim().length > 0) return;
          navigateAndClose(rTw.tweetPath);
        });

        const gutter = document.createElement('div');
        gutter.className = 'xenh-mlb-reply-gutter';
        const rAuthorPath = rTw.authorHandle ? `/${rTw.authorHandle}` : rTw.tweetPath;
        const rAvLink = document.createElement('a');
        rAvLink.className = 'xenh-mlb-avatar-link';
        rAvLink.href = rAuthorPath;
        rAvLink.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();
          navigateAndClose(rAuthorPath);
        });
        if (rTw.avatar) {
          const rAv = document.createElement('img');
          rAv.src = rTw.avatar;
          rAv.alt = rTw.authorName || rTw.authorHandle || '';
          rAv.loading = 'lazy';
          rAvLink.appendChild(rAv);
        }
        gutter.appendChild(rAvLink);
        if (hasConnectorBelow) {
          const line = document.createElement('div');
          line.className = 'xenh-mlb-thread-line';
          gutter.appendChild(line);
        }
        row.appendChild(gutter);

        const mainCol = document.createElement('div');
        mainCol.className = 'xenh-mlb-reply-main';

        const hdr = document.createElement('div');
        hdr.className = 'xenh-mlb-reply-hdr';
        hdr.appendChild(cardRenderer.buildAuthorInlineLine(rTw, navigateAndClose));
        const rMore = document.createElement('button');
        rMore.type = 'button';
        rMore.className = 'xenh-mlb-more-btn';
        rMore.setAttribute('aria-haspopup', 'menu');
        rMore.setAttribute('aria-expanded', 'false');
        rMore.setAttribute('aria-label', t('masonry_more_btn'));
        rMore.appendChild(createSvgIcon(ICONS.moreDots, '16px'));
        rMore.addEventListener('click', (e) => {
          e.stopPropagation();
          hideHoverTooltip();
          actions.openPopover(
            rMore,
            actions.buildMoreMenuItems(rTw, {
              navigate: navigateAndClose,
              accountUid: sessionAccountUid,
              accountGen: sessionAccountGen,
            }),
            { align: 'end' }
          );
        });
        hdr.appendChild(rMore);
        mainCol.appendChild(hdr);

        const replyCanShow = canShowTweet(rTw);
        if (!replyCanShow) {
          const mask = document.createElement('div');
          mask.className = 'xenh-mc-sensitive';
          const msg = document.createElement('div');
          msg.textContent = rTw.visibility?.interstitialText || t('masonry_sensitive_mask');
          const showBtn = document.createElement('button');
          showBtn.type = 'button';
          showBtn.className = 'xenh-masonry-tb-btn';
          showBtn.textContent = t('masonry_sensitive_show');
          showBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            revealTweet(rTw);
            const nextRow = buildReplyItemEl(item, hasConnectorBelow, registerCleanup);
            row.replaceWith(nextRow);
          });
          mask.append(msg, showBtn);
          mainCol.appendChild(mask);
        } else {
          if (rTw.text) {
            const rTb = cardRenderer.buildTweetTextBlock({
              tweet: rTw,
              variant: 'reply',
              entryKey: currentEntryKey,
              navigate: navigateAndClose,
            });
            if (rTb) {
              if (registerCleanup) registerCleanup(rTb.destroy);
              else sessionCleanups.push(rTb.destroy);
              mainCol.appendChild(rTb.el);
            }
          }

          if (Array.isArray(rTw.media) && rTw.media.length > 0) {
            const mGrid = document.createElement('div');
            mGrid.className = `xenh-mlb-reply-media${rTw.media.length > 1 ? ' is-multi' : ''}`;
            rTw.media.slice(0, 4).forEach((rm) => {
              const mb = document.createElement('button');
              mb.type = 'button';
              mb.className = 'xenh-mlb-reply-media-btn';
              const rmi = document.createElement('img');
              rmi.src = rm.poster || rm.displayUrl || rm.origUrl || '';
              rmi.alt = rm.alt || '';
              rmi.loading = 'lazy';
              mb.appendChild(rmi);
              mb.addEventListener('click', (e) => {
                e.stopPropagation();
                if (rm.type === 'photo') openReplyMediaPreview(rm, mb);
                else navigateAndClose(rTw.tweetPath);
              });
              mGrid.appendChild(mb);
            });
            mainCol.appendChild(mGrid);
          }

          if (canShowTweet(rTw.quoted)) {
            mainCol.appendChild(
              cardRenderer.buildQuote(rTw, navigateAndClose, true, {
                entryKey: currentEntryKey,
                registerTextBlock: (tb) => {
                  if (!tb) return;
                  if (registerCleanup) registerCleanup(tb.destroy);
                  else sessionCleanups.push(tb.destroy);
                },
                registerCleanup: (fn) => {
                  if (typeof fn !== 'function') return;
                  if (registerCleanup) registerCleanup(fn);
                  else sessionCleanups.push(fn);
                },
              })
            );
          }
        }

        // Compact interactive action bar per reply (Reply / Repost / Like / Share)
        const rActWrap = document.createElement('div');
        rActWrap.className = 'xenh-mlb-reply-actions';
        const rBar = document.createElement('div');
        rBar.className = 'xenh-mc-actions';
        rBar.setAttribute('role', 'group');

        const addRSlot = (btn) => {
          const s = document.createElement('div');
          s.className = 'xenh-mc-act-slot';
          s.appendChild(btn);
          rBar.appendChild(s);
        };

        // Reply button
        const rReplyBtn = document.createElement('button');
        rReplyBtn.type = 'button';
        rReplyBtn.className = 'xenh-mc-act has-count';
        rReplyBtn.setAttribute('aria-label', t('masonry_reply'));
        const rrIco = document.createElement('span');
        rrIco.className = 'xenh-mc-act-ico';
        rrIco.appendChild(createSvgIcon(icons.reply, '18px'));
        const rrCnt = document.createElement('span');
        rrCnt.className = 'xenh-mc-act-cnt';
        rrCnt.textContent = formatCompactNumber(rTw.replyCount);
        rReplyBtn.append(rrIco, rrCnt);
        rReplyBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          focusReplyTo(rTw);
        });
        addRSlot(rReplyBtn);

        // Repost button
        const rRtBtn = document.createElement('button');
        rRtBtn.type = 'button';
        rRtBtn.className = `xenh-mc-act has-count is-retweet${rV.retweeted ? ' is-retweeted' : ''}`;
        const rtIco = document.createElement('span');
        rtIco.className = 'xenh-mc-act-ico';
        rtIco.appendChild(createSvgIcon(icons.retweet, '18px'));
        const rtCnt = document.createElement('span');
        rtCnt.className = 'xenh-mc-act-cnt';
        rtCnt.textContent = formatCompactNumber(typeof rV.retweetCount === 'number' ? rV.retweetCount : rTw.retweetCount);
        rRtBtn.append(rtIco, rtCnt);
        let rtBusy = false;
        rRtBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          if (rtBusy) return;
          if (!assertSessionAccount()) return;
          rtBusy = true;
          const prev = Boolean(rV.retweeted);
          const next = !prev;
          const prevCnt = typeof rV.retweetCount === 'number' ? rV.retweetCount : Number(rTw.retweetCount) || 0;
          rV.retweeted = next;
          rV.retweetCount = Math.max(0, prevCnt + (next ? 1 : -1));
          rRtBtn.classList.toggle('is-retweeted', next);
          rtCnt.textContent = formatCompactNumber(rV.retweetCount);
          const ok = await sendViewerIntent(sessionAccountUid, rTw.id, 'retweeted', next, sessionAccountGen);
          if (!ok) {
            rV.retweeted = prev;
            rV.retweetCount = prevCnt;
            rRtBtn.classList.toggle('is-retweeted', prev);
            rtCnt.textContent = formatCompactNumber(prevCnt);
            showToast(t(next ? 'masonry_repost_fail' : 'masonry_unrepost_fail'));
          } else if (isWriteAccountStillActive(sessionAccountUid, sessionAccountGen)) {
            store.reconcile({ id: rTw.id, retweeted: next, retweetCount: rV.retweetCount, revision: store.revision() });
          }
          rtBusy = false;
        });
        addRSlot(rRtBtn);

        // Like button
        const rLikeBtn = document.createElement('button');
        rLikeBtn.type = 'button';
        rLikeBtn.className = `xenh-mc-act has-count is-like${rV.favorited ? ' is-liked' : ''}`;
        const rlIco = document.createElement('span');
        rlIco.className = 'xenh-mc-act-ico';
        rlIco.appendChild(createSvgIcon(rV.favorited ? ICONS.heartFilled : icons.like, '18px'));
        const rlCnt = document.createElement('span');
        rlCnt.className = 'xenh-mc-act-cnt';
        rlCnt.textContent = formatCompactNumber(typeof rV.favoriteCount === 'number' ? rV.favoriteCount : 0);
        rLikeBtn.append(rlIco, rlCnt);
        let likeBusy = false;
        rLikeBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          if (likeBusy) return;
          if (!assertSessionAccount()) return;
          likeBusy = true;
          const prev = Boolean(rV.favorited);
          const next = !prev;
          const prevCnt = typeof rV.favoriteCount === 'number' ? rV.favoriteCount : 0;
          rV.favorited = next;
          rV.favoriteCount = Math.max(0, prevCnt + (next ? 1 : -1));
          rLikeBtn.classList.toggle('is-liked', next);
          rlIco.replaceChildren(createSvgIcon(next ? ICONS.heartFilled : icons.like, '18px'));
          rlCnt.textContent = formatCompactNumber(rV.favoriteCount);
          const ok = await sendViewerIntent(sessionAccountUid, rTw.id, 'favorited', next, sessionAccountGen);
          if (!ok) {
            rV.favorited = prev;
            rV.favoriteCount = prevCnt;
            rLikeBtn.classList.toggle('is-liked', prev);
            rlIco.replaceChildren(createSvgIcon(prev ? ICONS.heartFilled : icons.like, '18px'));
            rlCnt.textContent = formatCompactNumber(prevCnt);
            showToast(t(next ? 'likes_like_fail' : 'likes_unlike_fail'));
          } else if (isWriteAccountStillActive(sessionAccountUid, sessionAccountGen)) {
            store.reconcile({ id: rTw.id, favorited: next, favoriteCount: rV.favoriteCount, revision: store.revision() });
          }
          likeBusy = false;
        });
        addRSlot(rLikeBtn);

        // Share button
        const rRight = document.createElement('div');
        rRight.className = 'xenh-mc-act-right';
        const rShareBtn = document.createElement('button');
        rShareBtn.type = 'button';
        rShareBtn.className = 'xenh-mc-act is-icon-only';
        rShareBtn.setAttribute('aria-label', t('tbtn_share'));
        rShareBtn.appendChild(createSvgIcon(icons.share, '18px'));
        rShareBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          hideHoverTooltip();
          actions.openPopover(
            rShareBtn,
            actions.buildShareMenuItems(rTw, { navigate: navigateAndClose }),
            { align: 'end' }
          );
        });
        rRight.appendChild(rShareBtn);
        rBar.appendChild(rRight);

        rActWrap.appendChild(rBar);
        mainCol.appendChild(rActWrap);
        row.appendChild(mainCol);
        return row;
      };

      const hydrateFocalCounts = (focal) => {
        if (!focal || !focal.tweet || !overlay) return;
        const ft = focal.tweet;
        const fv = focal.viewer;
        if (ft.replyCount > tweet.replyCount) {
          tweet.replyCount = ft.replyCount;
          overlay.querySelectorAll('[data-xenh-mc-act="reply"] .xenh-mc-act-cnt').forEach((el) => {
            el.textContent = formatCompactNumber(tweet.replyCount);
          });
        }
        if (ft.viewsCount > tweet.viewsCount) {
          tweet.viewsCount = ft.viewsCount;
          const vNumEl = postBox.querySelector('.xenh-mlb-views-num');
          if (vNumEl) vNumEl.textContent = formatLightboxViewsCount(tweet.viewsCount);
          overlay.querySelectorAll('[data-xenh-mc-act="views"] .xenh-mc-act-cnt').forEach((el) => {
            el.textContent = formatCompactNumber(tweet.viewsCount);
          });
        }
        if (ft.quoteCount > 0) {
          tweet.quoteCount = ft.quoteCount;
          quotesLink.style.display = '';
        }
        if (typeof ft.authorFollowing === 'boolean' && tweet.authorFollowing === null) {
          tweet.authorFollowing = ft.authorFollowing;
        }
        if (typeof ft.authorMuting === 'boolean' && tweet.authorMuting === null) {
          tweet.authorMuting = ft.authorMuting;
        }
        if (fv && typeof fv.bookmarkCount === 'number') {
          tweet.bookmarkCount = fv.bookmarkCount;
          const curV = store.getViewer(tweet.id);
          if (!curV || curV.bookmarkCount === null) {
            store.reconcile({ id: tweet.id, bookmarkCount: fv.bookmarkCount, revision: store.revision() });
          }
        }
        if (typeof ft.isTranslatable === 'boolean' && tweet.isTranslatable === null) {
          tweet.isTranslatable = ft.isTranslatable;
        }
        if (ft.lang && !tweet.lang) tweet.lang = ft.lang;
        if (translationCtrl) {
          translationCtrl.seedFromTweet(ft);
          if (ft.quoted) translationCtrl.seedFromTweet(ft.quoted);
        }
      };

      const mountedReplyThreads = new Map(); // threadId -> el
      const replyThreadCleanups = new Map(); // threadId -> Array<fn>
      let repliesStatusEl = null;

      const flushReplyThreadCleanups = (threadId) => {
        const fns = replyThreadCleanups.get(threadId);
        if (!fns) return;
        replyThreadCleanups.delete(threadId);
        for (let i = 0; i < fns.length; i++) {
          try {
            fns[i]();
          } catch (_) {}
        }
      };

      const flushAllReplyCleanups = () => {
        for (const id of Array.from(replyThreadCleanups.keys())) {
          flushReplyThreadCleanups(id);
        }
      };
      sessionCleanups.push(flushAllReplyCleanups);

      const buildReplyThreadEl = (th) => {
        flushReplyThreadCleanups(th.id);
        const cleanups = [];
        replyThreadCleanups.set(th.id, cleanups);
        const registerCleanup = (fn) => {
          if (typeof fn === 'function') cleanups.push(fn);
        };
        const thEl = document.createElement('div');
        thEl.className = 'xenh-mlb-reply-thread';
        for (let ii = 0; ii < th.items.length; ii++) {
          const hasMoreBelow = ii < th.items.length - 1 || Boolean(th.moreCursor);
          thEl.appendChild(buildReplyItemEl(th.items[ii], hasMoreBelow, registerCleanup));
        }
        if (th.moreCursor && th.moreCursor.value) {
          const subBtn = document.createElement('button');
          subBtn.type = 'button';
          subBtn.className = 'xenh-mlb-sub-more';
          const dots = document.createElement('span');
          dots.className = 'xenh-mlb-sub-dots';
          const lbl = document.createElement('span');
          lbl.textContent = th.moreCursor.label || t('masonry_lb_show_replies');
          subBtn.append(dots, lbl);
          subBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            if (subBtn.disabled) return;
            subBtn.disabled = true;
            const curSeq = repliesSeq;
            let res = null;
            try {
              res = await fetchTweetDetailReplies({
                tweetId: tweet.id,
                cursor: th.moreCursor.value,
                rankingMode,
                withFocalTweet: false,
                expectedAccountUid: getLoggedInUserId() || '',
                bypassCache: true,
              });
            } catch (_) {
              res = { ok: false };
            }
            if (seq !== loadSeq || curSeq !== repliesSeq || !overlay) return;
            if (res.ok && res.parsed) {
              const modAdd =
                res.parsed.moduleAdds.find((m) => m.moduleEntryId === th.id) ||
                res.parsed.moduleAdds[0] ||
                null;
              const extraItems = modAdd
                ? modAdd.items
                : res.parsed.threads.flatMap((x) => x.items || []);
              for (const ex of extraItems) {
                if (ex && ex.tweet && !seenReplyIds.has(ex.tweet.id)) {
                  seenReplyIds.add(ex.tweet.id);
                  th.items.push(ex);
                }
              }
              th.moreCursor = modAdd && modAdd.moreCursor ? modAdd.moreCursor : null;
              // Rebuild only this expanded thread in place instead of wiping the whole list
              const updated = buildReplyThreadEl(th);
              thEl.replaceWith(updated);
              mountedReplyThreads.set(th.id, updated);
            } else {
              subBtn.disabled = false;
              showToast(t('masonry_lb_replies_fail'));
            }
          });
          thEl.appendChild(subBtn);
        }
        return thEl;
      };

      const renderRepliesDom = ({ fullReset = false, prependedThread = null } = {}) => {
        if (!overlay || !repliesBox.isConnected) return;
        if (fullReset) {
          flushAllReplyCleanups();
          mountedReplyThreads.clear();
          repliesBox.replaceChildren();
          repliesStatusEl = null;
        }
        if (repliesStatusEl) {
          repliesStatusEl.remove();
          repliesStatusEl = null;
        }

        if (repliesLoading && replyThreads.length === 0) {
          const skWrap = document.createElement('div');
          for (let si = 0; si < 3; si++) {
            const sk = document.createElement('div');
            sk.className = 'xenh-mlb-reply-skel';
            sk.setAttribute('aria-hidden', 'true');
            const av = document.createElement('div');
            av.className = 'xenh-mlb-reply-skel-av';
            const lines = document.createElement('div');
            lines.className = 'xenh-mlb-reply-skel-lines';
            const l1 = document.createElement('span');
            l1.style.width = '55%';
            const l2 = document.createElement('span');
            l2.style.width = si % 2 === 0 ? '88%' : '72%';
            lines.append(l1, l2);
            sk.append(av, lines);
            skWrap.appendChild(sk);
          }
          repliesStatusEl = skWrap;
          repliesBox.appendChild(skWrap);
          return;
        }

        if (prependedThread && !mountedReplyThreads.has(prependedThread.id)) {
          const el = buildReplyThreadEl(prependedThread);
          mountedReplyThreads.set(prependedThread.id, el);
          repliesBox.insertBefore(el, repliesBox.firstChild);
        }

        const frag = document.createDocumentFragment();
        for (let ti = 0; ti < replyThreads.length; ti++) {
          const th = replyThreads[ti];
          if (mountedReplyThreads.has(th.id)) continue;
          const thEl = buildReplyThreadEl(th);
          mountedReplyThreads.set(th.id, thEl);
          frag.appendChild(thEl);
        }
        if (frag.childNodes.length > 0) repliesBox.appendChild(frag);

        if (repliesError) {
          const errRow = document.createElement('div');
          errRow.className = 'xenh-mlb-replies-err';
          const errTxt = document.createElement('span');
          errTxt.textContent = repliesError;
          const retryBtn = document.createElement('button');
          retryBtn.type = 'button';
          retryBtn.className = 'xenh-mlb-replies-retry';
          retryBtn.textContent = t('retry_btn');
          retryBtn.addEventListener('click', () => loadRepliesPage({ reset: replyThreads.length === 0, bypassCache: true }));
          errRow.append(errTxt, retryBtn);
          repliesStatusEl = errRow;
          repliesBox.appendChild(errRow);
        } else if (repliesBottomCursor) {
          const moreBtn = document.createElement('button');
          moreBtn.type = 'button';
          moreBtn.className = 'xenh-mlb-load-more';
          moreBtn.disabled = repliesLoading;
          moreBtn.textContent = repliesLoading
            ? t('likes_loading')
            : repliesBottomCursorLabel || t('masonry_lb_show_more_replies');
          moreBtn.addEventListener('click', () => loadRepliesPage({ reset: false }));
          repliesStatusEl = moreBtn;
          repliesBox.appendChild(moreBtn);
        }
      };

      const loadRepliesPage = async ({ reset = false, bypassCache = false, autoSkipDepth = 0 } = {}) => {
        if (repliesLoading && !reset && autoSkipDepth === 0) return;
        const mySeq = reset ? ++repliesSeq : repliesSeq;
        if (reset) {
          replyThreads.length = 0;
          seenReplyIds.clear();
          seenReplyIds.add(tweet.id);
          repliesBottomCursor = '';
          repliesBottomCursorLabel = '';
          repliesBottomCursorIsShowMore = false;
        }
        const reqCursor = reset ? '' : repliesBottomCursor;
        repliesLoading = true;
        repliesError = '';
        renderRepliesDom({ fullReset: reset });

        let res = null;
        try {
          res = await fetchTweetDetailReplies({
            tweetId: tweet.id,
            cursor: reqCursor,
            rankingMode,
            withFocalTweet: reset,
            expectedAccountUid: getLoggedInUserId() || '',
            bypassCache,
          });
        } catch (_) {
          res = { ok: false, error: t('masonry_lb_replies_fail') };
        }
        if (seq !== loadSeq || mySeq !== repliesSeq || !overlay) return;

        if (!res.ok || !res.parsed) {
          repliesLoading = false;
          repliesError = (res && res.error) || t('masonry_lb_replies_fail');
          renderRepliesDom();
          return;
        }

        if (res.parsed.focal) hydrateFocalCounts(res.parsed.focal);

        let addedCount = 0;
        for (const th of res.parsed.threads || []) {
          const freshItems = [];
          for (const it of th.items || []) {
            if (it && it.tweet && !seenReplyIds.has(it.tweet.id)) {
              seenReplyIds.add(it.tweet.id);
              freshItems.push(it);
              addedCount++;
            }
          }
          if (freshItems.length > 0) {
            replyThreads.push({ id: th.id, items: freshItems, moreCursor: th.moreCursor || null });
          }
        }
        const nextCur = res.parsed.bottomCursor || '';
        const nextLabel = res.parsed.bottomCursorLabel || '';
        const nextIsShowMore = Boolean(res.parsed.bottomCursorIsShowMore);
        const advancedCursor = Boolean(nextCur && nextCur !== reqCursor);

        if (!reset && addedCount === 0) {
          if (
            advancedCursor &&
            !res.parsed.terminatedBottom &&
            !res.parsed.sawRelatedModule &&
            !nextIsShowMore &&
            autoSkipDepth < 2
          ) {
            repliesBottomCursor = nextCur;
            repliesBottomCursorLabel = nextLabel;
            repliesBottomCursorIsShowMore = nextIsShowMore;
            return loadRepliesPage({ reset: false, bypassCache: true, autoSkipDepth: autoSkipDepth + 1 });
          }
          if (advancedCursor && nextIsShowMore) {
            repliesBottomCursor = nextCur;
            repliesBottomCursorLabel = nextLabel;
            repliesBottomCursorIsShowMore = true;
          } else {
            repliesBottomCursor = '';
            repliesBottomCursorLabel = '';
            repliesBottomCursorIsShowMore = false;
          }
        } else {
          repliesBottomCursor = advancedCursor ? nextCur : '';
          repliesBottomCursorLabel = advancedCursor ? nextLabel : '';
          repliesBottomCursorIsShowMore = advancedCursor ? nextIsShowMore : false;
        }

        repliesLoading = false;
        renderRepliesDom();
      };

      sortBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        actions.openPopover(
          sortBtn,
          ['Relevance', 'Recency', 'Likes'].map((mode) => ({
            icon: rankingMode === mode ? ICONS.check : null,
            label: getSortLabel(mode),
            active: rankingMode === mode,
            onSelect: () => {
              if (rankingMode === mode) return;
              rankingMode = mode;
              sortLabelEl.textContent = getSortLabel(mode);
              loadRepliesPage({ reset: true });
            },
          }))
        );
      });

      const submitInlineReply = async () => {
        if (replySending) return;
        const textVal = compInput.value.trim();
        if (!textVal) return;
        if (!assertSessionAccount()) return;
        const submittedUid = sessionAccountUid;
        const submittedAccountGen = sessionAccountGen;
        const submittedTargetId = replyTarget.id || tweet.id;
        replySending = true;
        syncComposerUi();
        const res = await postInlineReplyTweet({
          replyToTweetId: submittedTargetId,
          text: textVal,
          expectedAccountUid: submittedUid,
          expectedAccountGen: submittedAccountGen,
        });
        if (res && res.ok) {
          // Always bust cached TweetDetail even if the user closed the lightbox mid-request
          for (const m of ['Relevance', 'Recency', 'Likes']) {
            tweetDetailCache.delete(`${submittedUid}|${tweet.id}|${m}`);
          }
          tweet.replyCount = (Number(tweet.replyCount) || 0) + 1;
          const nextReplyCntTxt = formatCompactNumber(tweet.replyCount);
          const hostElNow = document.getElementById('xenh-masonry-host');
          if (hostElNow) {
            hostElNow
              .querySelectorAll(`.xenh-masonry-card[data-xenh-mc-tid="${tweet.id}"] [data-xenh-mc-act="reply"] .xenh-mc-act-cnt`)
              .forEach((el) => {
                el.textContent = nextReplyCntTxt;
              });
          }
        }
        if (seq !== loadSeq || !overlay) return;
        replySending = false;
        if (res && res.ok) {
          // Preserve any new draft typed while the previous reply was in flight
          if (compInput.value.trim() === textVal) {
            compInput.value = '';
          }
          if ((replyTarget.id || tweet.id) === submittedTargetId) {
            replyTarget = { id: tweet.id, handle: tweet.authorHandle };
            replyTargetRow.style.display = 'none';
          }
          syncComposerUi();
          overlay.querySelectorAll('[data-xenh-mc-act="reply"] .xenh-mc-act-cnt').forEach((el) => {
            el.textContent = formatCompactNumber(tweet.replyCount);
          });
          if (res.created && res.created.tweet && !seenReplyIds.has(res.created.tweet.id)) {
            seenReplyIds.add(res.created.tweet.id);
            const newThread = {
              id: `reply-${res.created.tweet.id}`,
              items: [res.created],
              moreCursor: null,
            };
            replyThreads.unshift(newThread);
            renderRepliesDom({ prependedThread: newThread });
          }
          showToast(t('masonry_lb_reply_sent'));
        } else {
          syncComposerUi();
          showToast((res && res.error) || t('masonry_lb_reply_fail'));
        }
      };

      compSubmit.addEventListener('click', (e) => {
        e.stopPropagation();
        submitInlineReply();
      });
      compInput.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          e.stopPropagation();
          submitInlineReply();
        }
      });

      // Auto-load next page of replies when scrolling near bottom of right sidebar
      side.onscroll = () => {
        if (!repliesBottomCursor || repliesLoading || repliesError) return;
        if (side.scrollHeight - (side.scrollTop + side.clientHeight) < 260) {
          loadRepliesPage({ reset: false });
        }
      };

      syncSlidePosition({ animate: false });
      syncAllActionBars();
      loadRepliesPage({ reset: true });
    };

    const open = (entryKey, mediaIdx = 0, overrideTweetId = '') => {
      close({ immediate: true, navigateBack: false });
      const entry = store.getEntry(entryKey);
      const tweet = resolveMediaTweetForEntry(entry, overrideTweetId);
      if (!tweet || !tweet.media.length) return;

      opener = document.activeElement;
      document.querySelectorAll('.xenh-masonry-lightbox[inert]').forEach((el) => el.remove());
      currentEntryKey = entryKey;
      pinnedEntryKey = entryKey;
      onPinChange?.(entryKey, 'lightbox', true);
      currentTweetIdOverride = tweet.id;
      currentMediaIdx = Math.max(0, Math.min(mediaIdx, tweet.media.length - 1));
      renderedTweetKey = '';
      sideHidden = (window.innerWidth || 1280) <= 1024;

      const theme = getThemePalette();
      const isXweb = isNewXWebFrontend();
      const sampledBg = (() => {
        try {
          const bg = getComputedStyle(document.body).backgroundColor || '';
          if (isNonTransparentBg(bg)) return bg;
        } catch (_) {}
        return theme.mode === 'light' ? '#ffffff' : theme.mode === 'dim' ? '#15202b' : '#000000';
      })();
      const borderCol =
        theme.mode === 'light'
          ? 'rgb(239, 243, 244)'
          : theme.mode === 'dim'
            ? 'rgb(56, 68, 77)'
            : 'rgba(255, 255, 255, 0.15)';
      const dividerCol =
        theme.mode === 'light'
          ? 'rgb(239, 243, 244)'
          : theme.mode === 'dim'
            ? 'rgb(56, 68, 77)'
            : 'rgba(255, 255, 255, 0.2)';
      const threadLineCol =
        theme.mode === 'light'
          ? 'rgb(207, 217, 222)'
          : theme.mode === 'dim'
            ? 'rgb(66, 83, 100)'
            : 'rgb(51, 54, 57)';
      const lbText = isXweb && theme.mode === 'dark' ? '#ffffff' : theme.text;
      const lbMuted = isXweb && theme.mode === 'dark' ? '#999999' : theme.muted;

      overlay = markMasonryOwn(document.createElement('div'));
      overlay.id = 'xenh-masonry-lightbox';
      overlay.tabIndex = -1;
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', t('masonry_preview'));
      overlay.style.overscrollBehavior = 'contain';
      overlay.className = `xenh-backdrop-lightbox xenh-masonry-lightbox${isXweb ? ' is-x-web' : ''}${theme.mode === 'light' ? ' is-light' : ''}`;
      overlay.dataset.theme = theme.mode;
      overlay.style.setProperty('--xenh-mlb-bg', sampledBg);
      overlay.style.setProperty('--xenh-mlb-border', borderCol);
      overlay.style.setProperty('--xenh-mlb-divider', dividerCol);
      overlay.style.setProperty(
        '--xenh-mlb-skel',
        theme.mode === 'light' ? 'rgba(15, 20, 25, 0.11)' : 'rgba(255, 255, 255, 0.12)'
      );
      overlay.style.setProperty('--xenh-mlb-thread-line', threadLineCol);
      overlay.style.colorScheme = theme.mode === 'light' ? 'light' : 'dark';
      overlay.style.setProperty('--xenh-text', lbText);
      overlay.style.setProperty('--xenh-muted', lbMuted);
      overlay.style.setProperty('--xenh-border', borderCol);
      overlay.style.setProperty('--xenh-hover', theme.hover);

      // Left stage: full-bleed carousel + floating top-left Close / top-right Hide Post + 48px bottom bar
      const stage = document.createElement('div');
      stage.className = 'xenh-mlb-stage';

      const carousel = document.createElement('div');
      carousel.className = 'xenh-mlb-carousel';
      carousel.setAttribute('role', 'group');
      carousel.addEventListener(
        'wheel',
        (e) => {
          const z = getActiveZoomer();
          if (!z) return;
          e.preventDefault();
          const dy = Math.max(-180, Math.min(180, e.deltaY || 0));
          if (!dy) return;
          const factor = e.ctrlKey ? Math.exp(-dy * 0.008) : Math.exp(-dy * 0.0025);
          z.zoomBy(factor, e);
        },
        { passive: false }
      );
      stage.appendChild(carousel);

      // Top-left Close (X) button
      const closeWrap = document.createElement('div');
      closeWrap.className = 'xenh-mlb-ctrl-wrap is-left';
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'xenh-mlb-circle-btn xenh-mlb-close';
      closeBtn.setAttribute('aria-label', t('likes_close_preview'));
      closeBtn.setAttribute('data-xenh-tip', t('likes_close_preview'));
      closeBtn.appendChild(createSvgIcon(ICONS.lbClose, '20px'));
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        close();
      });
      closeWrap.appendChild(closeBtn);
      stage.appendChild(closeWrap);

      // Top-right Hide / Show Post sidebar toggle (>> / <<)
      const toggleWrap = document.createElement('div');
      toggleWrap.className = 'xenh-mlb-ctrl-wrap is-right';
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'xenh-mlb-circle-btn xenh-mlb-toggle-side';
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideHoverTooltip();
        sideHidden = !sideHidden;
        syncSideToggleBtn();
      });
      toggleWrap.appendChild(toggleBtn);
      stage.appendChild(toggleWrap);

      // Bottom engagement bar (48px)
      const bottomBar = document.createElement('div');
      bottomBar.className = 'xenh-mlb-bottom';
      const bottomInner = document.createElement('div');
      bottomInner.className = 'xenh-mlb-bottom-inner';
      bottomBar.appendChild(bottomInner);
      stage.appendChild(bottomBar);

      overlay.appendChild(stage);

      // Right 350px post sidebar
      const side = document.createElement('aside');
      side.className = 'xenh-mlb-side';
      side.setAttribute('aria-label', t('masonry_preview'));
      overlay.appendChild(side);

      overlay.addEventListener(
        'wheel',
        (e) => {
          if (!e.target.closest('.xenh-mlb-side')) e.preventDefault();
        },
        { passive: false }
      );

      resizeHandler = () => {
        const z = getActiveZoomer();
        if (z) z.reclamp();
      };
      window.addEventListener('resize', resizeHandler);

      keyHandler = (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (document.getElementById('xenh-stitch-backdrop') || document.getElementById('xenh-confirm-backdrop')) {
          return;
        }
        if (getActiveFullscreenElement()) return;
        const activeEl = document.activeElement;
        const inVideoPlayer = Boolean(activeEl && activeEl.closest && activeEl.closest('.xenh-mlb-vplayer'));
        const inEditable = Boolean(
          activeEl &&
            (activeEl.tagName === 'TEXTAREA' ||
              activeEl.tagName === 'INPUT' ||
              activeEl.isContentEditable)
        );
        if (overlay.querySelector('[role=menu]')) return;
        if (e.key === 'Tab') {
          const scope = replyPreview?.el?.isConnected ? replyPreview.el : overlay;
          const items = [...scope.querySelectorAll('button,a[href],input,textarea,[tabindex]')]
            .filter(
              (el) =>
                el !== overlay &&
                !el.disabled &&
                el.tabIndex >= 0 &&
                el.getClientRects().length &&
                getComputedStyle(el).visibility !== 'hidden'
            );
          const i = items.indexOf(activeEl);
          e.preventDefault();
          e.stopImmediatePropagation();
          const index =
            i < 0
              ? e.shiftKey
                ? items.length - 1
                : 0
              : (i + (e.shiftKey ? -1 : 1) + items.length) % items.length;
          (items[index] || closeBtn).focus();
          return;
        }
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        if (inEditable) {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopImmediatePropagation();
            activeEl.blur();
          }
          return;
        }
        const z = getActiveZoomer();
        if (z && ['+', '=', '-', '0'].includes(e.key)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          z.zoomBy(e.key === '0' ? 0 : e.key === '-' ? 0.8 : 1.25);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (replyPreview) closeReplyMediaPreview({ restoreFocus: true });
          else close();
        } else if (replyPreview) {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            e.stopPropagation();
          }
        } else if (e.key === 'ArrowLeft' && !inVideoPlayer) {
          e.preventDefault();
          e.stopPropagation();
          step(-1);
        } else if (e.key === 'ArrowRight' && !inVideoPlayer) {
          e.preventDefault();
          e.stopPropagation();
          step(1);
        }
      };
      window.addEventListener('keydown', keyHandler, true);

      unsubStore = store.subscribe((ev) => {
        if (ev && ev.type === 'viewer') syncAllActionBars();
        else if (!getCurrentContext().m) close({ immediate: true });
      });

      document.body.appendChild(overlay);
      syncSideToggleBtn();
      renderSession();
      const videoPlayerWrap = overlay.querySelector('.xenh-mlb-vplayer');
      if (videoPlayerWrap) videoPlayerWrap.focus({ preventScroll: true });
      else overlay.focus({ preventScroll: true });
    };

    return {
      open,
      close,
      isOpen: () => Boolean(overlay && overlay.isConnected),
      getCurrentEntryKey: () => (overlay && overlay.isConnected ? currentEntryKey : ''),
    };
  }

  function createVirtualMasonryView({
    store,
    layout,
    media,
    actions,
    translationCtrl = null,
    onRequestNextPage,
    onRetry,
    onRefreshFeed,
    onCardImpression = null,
    onCardLinger = null,
  }) {
    const NATIVE_STICKY_INSET = 53;
    // Several ResizeObserver batches may follow a cold remount. Keep the
    // original reading key until scrolling actually leaves the restored offset.
    let restored = null;
    const readingAnchor = (snap, inset) => {
      if (restored && Math.abs(restored.top - snap.rawLocalTop) > 1) restored = null;
      return restored?.anchor || layout.captureAnchor(snap.rawLocalTop, inset);
    };
    let cachedStickyInset = 0;
    const syncNewPostsStickyTop = () => {
      if (newPostsSlot && newPostsSlot.childNodes.length > 0) {
        newPostsSlot.style.setProperty('--xenh-masonry-sticky-top', `${getStickyInset() + 8}px`);
      }
    };
    const invalidateStickyInset = () => {
      cachedStickyInset = 0;
      syncNewPostsStickyTop();
    };
    const getStickyInset = () => {
      if (cachedStickyInset > 0) return cachedStickyInset;
      try {
        const primary = getPrimaryColumn() || document.querySelector('main');
        if (primary) {
          let maxStickyBottom = 0;
          const candidates = new Set();
          const wrap = primary.firstElementChild;
          if (wrap && wrap.firstElementChild) candidates.add(wrap.firstElementChild);
          for (const el of primary.querySelectorAll(
            ':scope > header, :scope > div > header, :scope > div > div, :scope > div > div > div'
          )) {
            if (candidates.size >= 24) break;
            candidates.add(el);
          }
          // Include ancestors of page-level tablists (catches stacked sticky tab bars on x-web Profile/Search)
          for (const tl of primary.querySelectorAll('[role="tablist"]')) {
            if (
              tl.closest(
                '#xenh-masonry-host, #xenh-profile-likes-feed, section, article, form, [role="dialog"], [data-xenh-masonry-home-composer="1"]'
              )
            ) {
              continue;
            }
            let cur = tl;
            for (let d = 0; cur && cur !== primary && d < 5; d++, cur = cur.parentElement) {
              candidates.add(cur);
            }
          }
          for (const el of candidates) {
            if (!el || !el.isConnected) continue;
            if (
              el.closest(
                '#xenh-masonry-host, #xenh-profile-likes-feed, section, article, form, [role="dialog"], [data-xenh-masonry-home-composer="1"]'
              )
            ) {
              continue;
            }
            if (el.querySelector('#xenh-masonry-host, #xenh-profile-likes-feed, section')) continue;
            const cs = getComputedStyle(el);
            if (cs.position !== 'sticky' && cs.position !== 'fixed') continue;
            if (cs.display === 'none' || cs.visibility === 'hidden') continue;
            const cssTop = parseFloat(cs.top);
            if (!Number.isFinite(cssTop) || cssTop < 0 || cssTop > 160) continue;
            const rect = el.getBoundingClientRect();
            const h = Math.round(rect.height || 0);
            if (h < 28 || h > 160 || rect.width < 120) continue;
            const stackedBottom = Math.round(cssTop + h);
            if (stackedBottom > maxStickyBottom && stackedBottom <= 200) {
              maxStickyBottom = stackedBottom;
            }
          }
          if (maxStickyBottom >= 40) {
            cachedStickyInset = maxStickyBottom;
            return maxStickyBottom;
          }
        }
      } catch (_) {}
      cachedStickyInset = NATIVE_STICKY_INSET;
      return NATIVE_STICKY_INSET;
    };
    let hostEl = null;
    let rootEl = null;
    let newPostsSlot = null;
    let stageWrap = null;
    let stageEl = null;
    let footerEl = null;
    let lightbox = null;
    let scrollAdapter = null;
    let cardRo = null;
    let textMutObserver = null;
    let textMutRaf = 0;
    const dirtyTextKeys = new Set();
    let themeObserver = null;
    let footerIo = null;
    let cardVisIo = null;
    let cardVisChangeHandler = null;
    let homeNavClickHandler = null;
    let unsubStore = null;
    let selectionListener = null;

    const CARD_LINGER_MS = 500;
    const activeVisibleCards = new Map(); // entryKey -> { visSig, entry, tweet, position, startMs, lingered, lingerTimer }
    const impressedCardKeys = new Set(); // visSig
    const lingeredCardKeys = new Set(); // visSig
    const flushedLingerKeys = new Set(); // visSig
    let visSyncTimer = 0;

    const getCardVisibilitySig = (key, entry) => {
      if (!entry) return String(key || '');
      if (entry.kind === 'thread' && Array.isArray(entry.threadTweetIds) && entry.threadTweetIds.length > 0) {
        const ids = entry.threadTweetIds.map(String);
        const shown = ids.length > 3 ? [ids[0], ids[ids.length - 1]] : ids;
        return `${key}|${shown.join(',')}`;
      }
      return `${key}|${String(entry.tweetId || '')}`;
    };

    const pruneStaleVisibilitySets = () => {
      const pruneSet = (set) => {
        if (set.size <= 300) return;
        for (const sig of Array.from(set)) {
          const sep = sig.lastIndexOf('|');
          const baseKey = sep > 0 ? sig.slice(0, sep) : sig;
          if (!store.getEntry(baseKey)) set.delete(sig);
        }
      };
      pruneSet(impressedCardKeys);
      pruneSet(lingeredCardKeys);
      pruneSet(flushedLingerKeys);
    };

    const finishCardVisibility = (key, { flush = true } = {}) => {
      const rec = activeVisibleCards.get(key);
      if (!rec) return;
      if (rec.lingerTimer) {
        clearTimeout(rec.lingerTimer);
        rec.lingerTimer = 0;
      }
      activeVisibleCards.delete(key);
      if (!flush || typeof onCardLinger !== 'function') return;
      const sig = rec.visSig || key;
      const now = Date.now();
      const elapsed = now - rec.startMs;
      if ((rec.lingered || elapsed >= CARD_LINGER_MS) && !flushedLingerKeys.has(sig)) {
        flushedLingerKeys.add(sig);
        if (!lingeredCardKeys.has(sig)) {
          lingeredCardKeys.add(sig);
          try {
            onCardLinger({
              key,
              entry: rec.entry,
              tweet: rec.tweet,
              position: rec.position,
              startMs: rec.startMs,
              endMs: now,
              phase: 'linger',
            });
          } catch (_) {}
        }
        try {
          onCardLinger({
            key,
            entry: rec.entry,
            tweet: rec.tweet,
            position: rec.position,
            startMs: rec.startMs,
            endMs: now,
            phase: 'flush',
          });
        } catch (_) {}
      }
    };

    const flushAllVisibleCards = ({ flush = true } = {}) => {
      for (const k of Array.from(activeVisibleCards.keys())) {
        finishCardVisibility(k, { flush });
      }
    };

    const resetCardVisibilityState = () => {
      if (visSyncTimer) {
        clearTimeout(visSyncTimer);
        visSyncTimer = 0;
      }
      flushAllVisibleCards({ flush: true });
      impressedCardKeys.clear();
      lingeredCardKeys.clear();
      flushedLingerKeys.clear();
    };

    const beginCardVisibility = (key) => {
      if (document.visibilityState === 'hidden') return;
      if (typeof onCardImpression !== 'function' && typeof onCardLinger !== 'function') return;
      const entry = store.getEntry(key);
      const tweet = entry && entry.tweetId ? store.getTweet(entry.tweetId) : null;
      if (!entry || !tweet) return;
      const visSig = getCardVisibilitySig(key, entry);
      const position = store.getEntryOrderIndex ? store.getEntryOrderIndex(key) : 0;
      if (!impressedCardKeys.has(visSig)) {
        impressedCardKeys.add(visSig);
        if (typeof onCardImpression === 'function') {
          try {
            onCardImpression({ key, entry, tweet, position });
          } catch (_) {}
        }
      }
      const existingRec = activeVisibleCards.get(key);
      if (existingRec && existingRec.visSig !== visSig) {
        finishCardVisibility(key, { flush: true });
      }
      if (typeof onCardLinger !== 'function' || flushedLingerKeys.has(visSig) || activeVisibleCards.has(key)) {
        return;
      }
      const startMs = Date.now();
      const rec = { visSig, entry, tweet, position, startMs, lingered: lingeredCardKeys.has(visSig), lingerTimer: 0 };
      if (!rec.lingered) {
        rec.lingerTimer = setTimeout(() => {
          rec.lingerTimer = 0;
          const cur = activeVisibleCards.get(key);
          if (cur !== rec || document.visibilityState === 'hidden') return;
          rec.lingered = true;
          if (!lingeredCardKeys.has(visSig)) {
            lingeredCardKeys.add(visSig);
            try {
              onCardLinger({
                key,
                entry: rec.entry,
                tweet: rec.tweet,
                position: rec.position,
                startMs: rec.startMs,
                endMs: Date.now(),
                phase: 'linger',
              });
            } catch (_) {}
          }
        }, CARD_LINGER_MS);
      }
      activeVisibleCards.set(key, rec);
    };

    const syncDynamicCardVisibility = () => {
      if (document.visibilityState === 'hidden' || !rootEl || !rootEl.isConnected) return;
      if (typeof onCardImpression !== 'function' && typeof onCardLinger !== 'function') return;
      const scEl = scrollAdapter && typeof scrollAdapter.getScrollerEl === 'function' ? scrollAdapter.getScrollerEl() : null;
      const vpRect =
        scEl && scEl !== document.documentElement && scEl !== document.body && typeof scEl.getBoundingClientRect === 'function'
          ? scEl.getBoundingClientRect()
          : { top: 0, bottom: window.innerHeight || 800, height: window.innerHeight || 800 };
      const vpTop = vpRect.top || 0;
      const vpBottom = vpRect.bottom || (vpTop + (vpRect.height || window.innerHeight || 800));
      const vpH = Math.max(1, vpBottom - vpTop);
      for (const [k, mounted] of mountedCards.entries()) {
        const el = mounted && mounted.el;
        if (!el || !el.isConnected) continue;
        const rect = el.getBoundingClientRect();
        const rectH = rect.height || 0;
        if (rectH <= 0) continue;
        // Only needed for tall cards whose dynamic pixel threshold (vpH * 0.4) can fall between fixed IO ratios
        if (rectH <= vpH * 0.8 && !activeVisibleCards.has(k)) continue;
        const interH = Math.max(0, Math.min(rect.bottom, vpBottom) - Math.max(rect.top, vpTop));
        const visibleEnough = interH >= Math.min(rectH * 0.5, vpH * 0.4);
        if (visibleEnough) {
          beginCardVisibility(k);
        } else if (activeVisibleCards.has(k)) {
          finishCardVisibility(k, { flush: true });
        }
      }
    };

    const scheduleDynamicVisibilitySync = () => {
      if (visSyncTimer) return;
      visSyncTimer = setTimeout(() => {
        visSyncTimer = 0;
        try {
          syncDynamicCardVisibility();
        } catch (_) {}
      }, 120);
    };

    const computeTweetContentSig = (tw, depth = 0) => {
      if (!tw) return '';
      const vis = tw.visibility;
      const mediaSig = Array.isArray(tw.media)
        ? tw.media
            .map(
              (m) =>
                `${m?.type || ''}|${m?.displayUrl || ''}|${m?.poster || ''}|${m?.videoUrl || ''}|${m?.balancedVideoUrl || ''}|${m?.hlsOnly ? 1 : 0}|${m?.sensitive ? 1 : 0}`
            )
            .join(';')
        : '';
      const poll = tw.poll;
      const pollSig = poll
        ? `${poll.cardUri || ''}|${poll.isFinal ? 1 : 0}|${poll.selectedChoiceIndex || 0}|${poll.endAtMs || 0}|${(poll.choices || [])
            .map((c) => `${c.index}:${c.label}:${c.count}`)
            .join(',')}`
        : '';
      const cn = tw.communityNote;
      const cnEntSig =
        cn && Array.isArray(cn.entities)
          ? cn.entities
              .map((e) => `${e?.fromIndex ?? ''}:${e?.toIndex ?? ''}:${e?.url || ''}:${e?.displayUrl || ''}:${e?.screenName || ''}`)
              .join(',')
          : '';
      const cnSig = cn
        ? `${cn.noteId || ''}|${cn.title || ''}|${cn.shortTitle || ''}|${cn.text || ''}|${cn.translated ? 1 : 0}|${cn.destinationUrl || ''}|${cn.ctaTitle || ''}|${cn.ctaUrl || ''}|${cnEntSig}`
        : '';
      const card = tw.card;
      const cardSig = card ? `${card.url || ''}|${card.title || ''}|${card.imgUrl || ''}|${card.thumb || ''}` : '';
      const tr = tw.translation;
      const trSig = tr ? `${tr.text || ''}|${tr.targetLang || ''}` : '';
      const qSig = depth < 1 && tw.quoted ? computeTweetContentSig(tw.quoted, depth + 1) : '';
      return [
        tw.id || '',
        tw.text || '',
        tw.isNoteTweet ? 1 : 0,
        tw.authorName || '',
        tw.authorHandle || '',
        tw.avatar || '',
        tw.verified ? 1 : 0,
        tw.verifiedType || '',
        tw.authorProtected ? 1 : 0,
        tw.replyCount ?? '',
        tw.viewsCount ?? '',
        tw.inReplyToScreenName || '',
        canShowTweet(tw) ? 1 : 0,
        tw.possiblySensitive ? 1 : 0,
        vis ? `${vis.kind || ''}|${vis.softInterventionText || ''}` : '',
        mediaSig,
        pollSig,
        cnSig,
        cardSig,
        trSig,
        qSig,
      ].join('\u001f');
    };
    const computeEntryContentSig = (entry) => {
      if (!entry) return '';
      const base = `${entry.kind || ''}|${entry.tweetId || ''}|${entry.mediaTweetId || ''}|${entry.pinned ? 1 : 0}|${entry.repostedBy || ''}|${entry.layoutRevision || 0}`;
      if (entry.kind === 'thread' && Array.isArray(entry.threadTweetIds) && entry.threadTweetIds.length > 0) {
        const subs = entry.threadTweetIds.map((id) => computeTweetContentSig(store.getTweet(id))).join('\u001e');
        return `${base}\u001d${subs}`;
      }
      return `${base}\u001d${computeTweetContentSig(entry.tweetId ? store.getTweet(entry.tweetId) : null)}`;
    };

    const mountedCards = new Map(); // entryKey -> { el, tweetId, syncViewer, updateWidth, destroy }
    const cardsByTweet = new Map();
    const destroyCard = (key, card) => {
      finishCardVisibility(key, { flush: true });
      cardVisIo?.unobserve(card.el);
      pendingMeasures.delete(key);
      cardRo?.unobserve(card.el);
      const group = cardsByTweet.get(card.tweetId);
      group?.delete(card);
      if (!group?.size) cardsByTweet.delete(card.tweetId);
      mountedCards.delete(key);
      card.destroy();
    };
    const pinnedReasons = new Map(); // entryKey -> Set<reason>
    const expandedKeys = new Set();
    const pendingMeasures = new Map();
    let lastTop = 0;
    let lastScrollDirDown = true;
    let lastFrameCost = 0;
    let scrollingToTopUntil = 0;
    let transitionFloorPx = 0;
    let preserveSidebarOnReplace = false;
    let scrollToTopOnNextUpdate = false;
    let reflowPending = false;
    let geometryDirty = true;
    let renderRaf = 0;
    let lastLayoutWidth = 0;
    let lastLayoutCols = 0;
    let lastLayoutTargetCols = 0;
    let lastLayoutColWidth = 0;
    let lastLayoutShowSidebar = false;
    let lastLayoutSidebarState = null;
    let emptyNativeMode = false;
    let lastLayoutFeedKey = '';
    let lastLayoutAccountUid = '';
    let lastHasItems = false;
    let lastCardWidthPref = 0;
    let lastCanvasMode = '';
    let lastLayoutFixedCols = -1;
    let lastRenderedStoreVersion = -1;
    let markedProfileHdr = null;
    let markedHomeComposer = null;
    let markedHostAncestors = [];
    let lastShellSig = '';
    const markHostAncestors = () => {
      for (const el of markedHostAncestors) {
        if (el) el.removeAttribute('data-xenh-masonry-ancestor');
      }
      markedHostAncestors = [];
      const xwebMain = hostEl?.closest('main:not([role])');
      if (!xwebMain || !hostEl) return;
      let cur = hostEl.parentElement;
      while (cur && cur !== xwebMain) {
        if (cur.tagName === 'DIV') {
          cur.setAttribute('data-xenh-masonry-ancestor', '1');
          markedHostAncestors.push(cur);
        }
        cur = cur.parentElement;
      }
    };
    let navMeasureCanvasCtx = null;
    let navHoverEl = null;
    let navHoverListener = null;
    let navAnimRaf = 0;
    const markedTabBars = new Map(); // tablistEl -> { tablist, row, slot, inner, borderRow, observer, sig }
    let tabBarSyncRaf = 0;

    const cleanupTabBarRecord = (rec) => {
      if (!rec) return;
      if (rec.observer) {
        try {
          rec.observer.disconnect();
        } catch (_) {}
      }
      if (rec.row) {
        rec.row.removeAttribute('data-xenh-masonry-tabrow');
      }
      if (rec.borderRow) {
        rec.borderRow.removeAttribute('data-xenh-masonry-tabrow-border');
        rec.borderRow.style.removeProperty('--xenh-masonry-tabrow-border');
      }
      if (rec.slot) {
        rec.slot.removeAttribute('data-xenh-masonry-tabslot');
        rec.slot.style.removeProperty('--xenh-masonry-tabslot-max');
      }
      if (rec.inner) {
        rec.inner.removeAttribute('data-xenh-masonry-tabinner');
        rec.inner.style.removeProperty('--xenh-masonry-tabinner-max');
      }
    };

    const clearMarkedTabBars = () => {
      if (tabBarSyncRaf) {
        cancelAnimationFrame(tabBarSyncRaf);
        tabBarSyncRaf = 0;
      }
      for (const rec of markedTabBars.values()) {
        cleanupTabBarRecord(rec);
      }
      markedTabBars.clear();
    };

    const scheduleTabBarSync = () => {
      if (tabBarSyncRaf) return;
      tabBarSyncRaf = requestAnimationFrame(() => {
        tabBarSyncRaf = 0;
        if (rootEl && rootEl.isConnected) syncMarkedTabBars();
      });
    };

    const getTablistSignature = (tl) => {
      const tabs = tl.querySelectorAll('[role="tab"]');
      let sig = `${tabs.length}:`;
      for (let i = 0; i < tabs.length; i++) {
        const tab = tabs[i];
        const cs = getComputedStyle(tab);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        sig += (tab.textContent || '').trim().length + ',';
      }
      return sig;
    };

    const measureTablistScrollWidth = (tl, targetEl) => {
      let w = tl.scrollWidth || 0;
      if (targetEl && targetEl !== tl) {
        const p = tl.parentElement;
        if (p && targetEl.contains(p)) {
          w = Math.max(w, p.scrollWidth || 0);
        }
        w = Math.max(w, targetEl.scrollWidth || 0);
      }
      return w;
    };

    const applyAdaptiveTabTargetWidth = (tl, targetEl, cssVarName, baseW) => {
      // Constrain to native base width first so flex-1 tabs do not artificially inflate scrollWidth,
      // then expand naturally if more tabs (e.g. 5-6+ pinned lists or expanded profile tabs) need room.
      targetEl.style.setProperty(cssVarName, `${baseW}px`);
      const scrollW = measureTablistScrollWidth(tl, targetEl);
      const finalW = scrollW > baseW + 1 ? Math.ceil(scrollW) + 2 : baseW;
      targetEl.style.setProperty(cssVarName, `${finalW}px`);
    };

    const markSingleTabBar = (primary, headerTablist) => {
      const NATIVE_TABBAR_W = 598;
      let row = null;
      let slot = null;
      let sibW = 0;

      // Walk up within the single-row tab bar (<=84px) to detect a horizontal flex row shared
      // with compact action siblings (e.g. Home "+" manage timelines button).
      let cur = headerTablist;
      for (let d = 0; d < 6 && cur && cur !== primary; d++) {
        const parent = cur.parentElement;
        if (!parent || parent === primary) break;
        const pr = parent.getBoundingClientRect();
        if (pr.height > 84) break;
        const pcs = getComputedStyle(parent);
        if (pcs.display.includes('flex') && pcs.flexDirection === 'row') {
          const flowKids = Array.from(parent.children).filter((kid) => {
            if (kid === cur) return true;
            const kcs = getComputedStyle(kid);
            if (kcs.display === 'none' || kcs.visibility === 'hidden') return false;
            if (kcs.position === 'absolute' || kcs.position === 'fixed') return false;
            const kr = kid.getBoundingClientRect();
            return kr.width > 0 && kr.height > 0;
          });
          if (flowKids.length >= 2) {
            let totalSibW = 0;
            for (const kid of flowKids) {
              if (kid === cur) continue;
              const kr = kid.getBoundingClientRect();
              const kcs = getComputedStyle(kid);
              totalSibW +=
                kr.width +
                (parseFloat(kcs.marginLeft) || 0) +
                (parseFloat(kcs.marginRight) || 0);
            }
            if (totalSibW > 0 && totalSibW <= 160) {
              row = parent;
              slot = cur;
              sibW = totalSibW;
              break;
            }
          }
        }
        cur = parent;
      }

      let observer = null;
      if (typeof MutationObserver === 'function') {
        observer = new MutationObserver(() => scheduleTabBarSync());
        try {
          observer.observe(headerTablist, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['data-xenh-media-orig', 'data-xenh-likes-orig'],
          });
        } catch (_) {}
      }
      const sig = getTablistSignature(headerTablist);

      if (row && slot) {
        const baseSlotW = Math.max(440, Math.round(NATIVE_TABBAR_W - sibW));
        row.setAttribute('data-xenh-masonry-tabrow', '1');
        slot.setAttribute('data-xenh-masonry-tabslot', '1');
        applyAdaptiveTabTargetWidth(headerTablist, slot, '--xenh-masonry-tabslot-max', baseSlotW);
        let borderRow = null;
        try {
          const slotCs = getComputedStyle(slot);
          const slotHasBorder = (parseFloat(slotCs.borderBottomWidth) || 0) > 0;
          if (slotHasBorder) {
            let outerHasBorder = false;
            let anc = row;
            for (let d = 0; d < 3 && anc && anc !== primary; d++, anc = anc.parentElement) {
              if (anc.getBoundingClientRect().height > 140) break;
              if ((parseFloat(getComputedStyle(anc).borderBottomWidth) || 0) > 0) {
                outerHasBorder = true;
                break;
              }
            }
            if (!outerHasBorder) {
              row.style.setProperty(
                '--xenh-masonry-tabrow-border',
                `${slotCs.borderBottomWidth} ${slotCs.borderBottomStyle} ${slotCs.borderBottomColor}`
              );
              row.setAttribute('data-xenh-masonry-tabrow-border', '1');
              borderRow = row;
            }
          }
        } catch (_) {}
        return { tablist: headerTablist, row, slot, inner: null, borderRow, observer, sig };
      }

      // Single-child tab bar without action siblings (Profile / Search / History / Home without "+")
      const nav = headerTablist.closest('nav');
      if (nav && primary.contains(nav) && nav !== primary && nav.getBoundingClientRect().height <= 84) {
        let inner = headerTablist;
        while (inner.parentElement && inner.parentElement !== nav) {
          inner = inner.parentElement;
        }
        inner.setAttribute('data-xenh-masonry-tabinner', '1');
        applyAdaptiveTabTargetWidth(headerTablist, inner, '--xenh-masonry-tabinner-max', NATIVE_TABBAR_W);
        return { tablist: headerTablist, row: null, slot: null, inner, borderRow: null, observer, sig };
      }

      const parent = headerTablist.parentElement;
      if (parent && parent !== primary && parent.getBoundingClientRect().height <= 84) {
        const pcs = getComputedStyle(parent);
        if (pcs.display.includes('flex') && pcs.flexDirection === 'row') {
          parent.setAttribute('data-xenh-masonry-tabrow', '1');
          headerTablist.setAttribute('data-xenh-masonry-tabslot', '1');
          applyAdaptiveTabTargetWidth(headerTablist, headerTablist, '--xenh-masonry-tabslot-max', NATIVE_TABBAR_W);
          return {
            tablist: headerTablist,
            row: parent,
            slot: headerTablist,
            inner: null,
            borderRow: null,
            observer,
            sig,
          };
        }
      }

      headerTablist.setAttribute('data-xenh-masonry-tabinner', '1');
      applyAdaptiveTabTargetWidth(headerTablist, headerTablist, '--xenh-masonry-tabinner-max', NATIVE_TABBAR_W);
      return { tablist: headerTablist, row: null, slot: null, inner: headerTablist, borderRow: null, observer, sig };
    };

    const syncMarkedTabBars = ({ force = false } = {}) => {
      const primary = getPrimaryColumn();
      if (!primary) {
        clearMarkedTabBars();
        return;
      }
      const activeList = Array.from(primary.querySelectorAll('[role="tablist"]')).filter((el) => {
        if (
          el.closest(
            'section, article, form, #xenh-masonry-host, #xenh-profile-likes-feed, [data-xenh-masonry-home-composer="1"]'
          )
        ) {
          return false;
        }
        if (!el.querySelector('[role="tab"]')) return false;
        const r = el.getBoundingClientRect();
        return r.height > 0 && r.width > 0;
      });
      const activeSet = new Set(activeList);

      for (const [tl, rec] of markedTabBars.entries()) {
        if (!activeSet.has(tl) || !tl.isConnected) {
          cleanupTabBarRecord(rec);
          markedTabBars.delete(tl);
        }
      }

      for (let i = 0; i < activeList.length; i++) {
        const tl = activeList[i];
        const existing = markedTabBars.get(tl);
        if (existing && !force) {
          const refsIntact =
            (!existing.row || (existing.row.isConnected && existing.row.contains(tl))) &&
            (!existing.slot || (existing.slot.isConnected && existing.slot.contains(tl))) &&
            (!existing.inner || (existing.inner.isConnected && existing.inner.contains(tl)));
          const nextSig = refsIntact ? getTablistSignature(tl) : '';
          if (refsIntact && nextSig === existing.sig) continue;
        }
        if (existing) {
          cleanupTabBarRecord(existing);
          markedTabBars.delete(tl);
        }
        markedTabBars.set(tl, markSingleTabBar(primary, tl));
      }
    };

    const getPrefs = () => ({
      masonryColumns: Number(state.config.masonryColumns) || 0,
      masonryCardWidth: clampMasonryCardWidth(state.config.masonryCardWidth),
      masonryCanvasMode: state.config.masonryCanvasMode || 'standard',
    });

    const isPinned = (key) => {
      const s = pinnedReasons.get(key);
      return Boolean(s && s.size > 0);
    };

    const setPin = (key, reason, active) => {
      if (!key) return;
      let s = pinnedReasons.get(key);
      if (active) {
        if (!s) {
          s = new Set();
          pinnedReasons.set(key, s);
        }
        s.add(reason);
      } else if (s) {
        s.delete(reason);
        if (s.size === 0) pinnedReasons.delete(key);
      }
    };

    const enableNavAnimDeferred = () => {
      if (navAnimRaf) cancelAnimationFrame(navAnimRaf);
      const root = document.documentElement;
      root.classList.remove('xenh-masonry-nav-anim');
      navAnimRaf = requestAnimationFrame(() => {
        navAnimRaf = requestAnimationFrame(() => {
          navAnimRaf = 0;
          if (root.classList.contains('xenh-masonry-wide-max')) {
            root.classList.add('xenh-masonry-nav-anim');
          }
        });
      });
    };

    const syncShellDecorations = () => {
      // Protect Profile Header & Home Composer from stretching across 3440px+ ultrawide screens
      if (markedProfileHdr && !markedProfileHdr.isConnected) markedProfileHdr = null;
      if (markedHomeComposer && !markedHomeComposer.isConnected) markedHomeComposer = null;
      if (!markedProfileHdr) {
        const isCommunityDetail = /^\/i\/communities\/\d+(?:\/|$)/i.test(location.pathname);
        const COMMUNITY_HDR_SEL = 'h1, h2, a[href$="/members"]';
        const pickHdr = (el) => {
          if (!el || el === hostEl || !el.querySelector) return null;
          // Never constrain the hidden native timeline itself (its <h2> title would otherwise match)
          if (el.tagName === 'SECTION' || el.hasAttribute('data-xenh-masonry-hidden-section')) return null;
          if (el.querySelector('section, #xenh-masonry-host, #xenh-profile-likes-feed')) return null;
          if (el.querySelector('a[href$="/header_photo"], [data-testid="UserName"]')) return el;
          if (!isCommunityDetail || !el.querySelector(COMMUNITY_HDR_SEL)) return null;
          if (!el.querySelector('[role="tablist"]')) return el;
          // Classic X wraps the community banner, info and tab bar together: constrain only the banner/info part
          for (const child of el.children) {
            if (!child.querySelector('[role="tablist"]') && child.querySelector(`${COMMUNITY_HDR_SEL}, img`)) {
              return child;
            }
          }
          return null;
        };
        if (hostEl && hostEl.parentElement) {
          const sibs = hostEl.parentElement.children;
          for (let i = 0; i < sibs.length; i++) {
            const hdrEl = pickHdr(sibs[i]);
            if (hdrEl) {
              hdrEl.setAttribute('data-xenh-masonry-profile-hdr', '1');
              markedProfileHdr = hdrEl;
              break;
            }
          }
        }
        // Classic X mounts Profile header ~400ms before <section>; tag it directly from primaryColumn if needed
        if (!markedProfileHdr) {
          const primary = getPrimaryColumn();
          const userName = primary ? primary.querySelector('[data-testid="UserName"]') : null;
          if (userName) {
            let hdrRoot = userName.parentElement;
            while (hdrRoot && hdrRoot !== primary) {
              if (
                hdrRoot.parentElement &&
                hdrRoot.parentElement.querySelector('[role="tablist"], section, [data-testid="emptyState"]') &&
                !hdrRoot.querySelector('[role="tablist"], section, [data-testid="emptyState"], #xenh-masonry-host, #xenh-profile-likes-feed')
              ) {
                hdrRoot.setAttribute('data-xenh-masonry-profile-hdr', '1');
                markedProfileHdr = hdrRoot;
                break;
              }
              hdrRoot = hdrRoot.parentElement;
            }
          }
        }
      }
      if (!markedHomeComposer && /^\/home\/?$/i.test(location.pathname)) {
        const primary = getPrimaryColumn();
        const colWrap = primary && primary.firstElementChild;
        if (colWrap) {
          const kids = colWrap.children;
          for (let i = 0; i < kids.length; i++) {
            const el = kids[i];
            if (
              el.querySelector &&
              !el.querySelector('section, #xenh-masonry-host, #xenh-profile-likes-feed') &&
              el.querySelector('[data-testid="tweetTextarea_0"], [data-testid="tweetButtonInline"]')
            ) {
              el.setAttribute('data-xenh-masonry-home-composer', '1');
              markedHomeComposer = el;
              break;
            }
          }
        }
      }
      markHostAncestors();
      syncMarkedTabBars();
    };

    const applyCanvasClasses = () => {
      const prefs = getPrefs();
      const root = document.documentElement;
      const wasMax = root.classList.contains('xenh-masonry-wide-max');
      const isMax = prefs.masonryCanvasMode === 'maximize';
      root.classList.add('xenh-masonry-wide-std');
      root.classList.toggle('xenh-masonry-wide-max', isMax);
      if (isMax && !wasMax) {
        enableNavAnimDeferred();
      } else if (!isMax) {
        if (navAnimRaf) {
          cancelAnimationFrame(navAnimRaf);
          navAnimRaf = 0;
        }
        root.classList.remove('xenh-masonry-nav-anim');
      }
      syncShellDecorations();
    };

    const clearCanvasClasses = () => {
      if (navAnimRaf) {
        cancelAnimationFrame(navAnimRaf);
        navAnimRaf = 0;
      }
      const root = document.documentElement;
      root.classList.remove(
        'xenh-masonry-wide-std',
        'xenh-masonry-wide-max',
        'xenh-masonry-stacked',
        'xenh-masonry-nav-anim',
        'xenh-masonry-show-sidebar',
        'xenh-masonry-full-bleed',
        'xenh-masonry-transitioning'
      );
      root.style.removeProperty('--xenh-masonry-nav-w');
      root.style.removeProperty('--xenh-masonry-nav-expanded-w');
      root.style.removeProperty('--xenh-masonry-primary-w');
      root.style.removeProperty('--xenh-masonry-sidebar-w');
      root.style.removeProperty('--xenh-masonry-left-w');
      root.style.removeProperty('--xenh-masonry-right-w');
      root.style.removeProperty('--xenh-masonry-side-w');
      root.style.removeProperty('--xenh-masonry-shell-w');
      if (markedProfileHdr) {
        markedProfileHdr.removeAttribute('data-xenh-masonry-profile-hdr');
        markedProfileHdr = null;
      }
      if (markedHomeComposer) {
        markedHomeComposer.removeAttribute('data-xenh-masonry-home-composer');
        markedHomeComposer = null;
      }
      for (const el of markedHostAncestors) {
        if (el) el.removeAttribute('data-xenh-masonry-ancestor');
      }
      markedHostAncestors = [];
      lastShellSig = '';
      clearMarkedTabBars();
    };

    const syncThemeVars = () => {
      if (!rootEl) return;
      const theme = getThemePalette();
      const themeChanged = rootEl.dataset.theme !== theme.mode;
      if (themeChanged) {
        layout.clearHeightCache();
        rootEl.dataset.theme = theme.mode;
      }
      if (themeChanged) {
        for (const rec of markedTabBars.values()) {
          if (rec && rec.borderRow) {
            syncMarkedTabBars({ force: true });
            break;
          }
        }
      }
      rootEl.classList.toggle('is-light', theme.mode === 'light');
      rootEl.classList.toggle('is-x-web', isNewXWebFrontend());
      for (const key of ['text', 'muted', 'border']) {
        rootEl.style.setProperty('--mc-' + key, theme[key]);
      }
      rootEl.style.setProperty('--xenh-hover', theme.hover);
      rootEl.style.setProperty(
        '--xenh-masonry-bar-bg',
        theme.mode === 'light'
          ? 'rgba(255, 255, 255, 0.85)'
          : theme.mode === 'dim'
            ? 'rgba(21, 32, 43, 0.82)'
            : 'rgba(0, 0, 0, 0.78)'
      );
      rootEl.style.setProperty(
        '--xenh-masonry-hover-bg',
        theme.mode === 'light' ? 'rgba(15, 20, 25, 0.03)' : 'rgba(255, 255, 255, 0.03)'
      );
      document.documentElement.style.setProperty(
        '--xenh-masonry-nav-bg',
        theme.mode === 'light'
          ? 'rgba(255, 255, 255, 0.96)'
          : theme.mode === 'dim'
            ? 'rgba(21, 32, 43, 0.96)'
            : 'rgba(0, 0, 0, 0.95)'
      );
      if (theme.mode === 'light') {
        rootEl.style.setProperty('--xenh-m-np-bg', 'rgba(255, 255, 255, 0.72)');
        rootEl.style.setProperty('--xenh-m-np-bg-hover', 'rgba(247, 249, 249, 0.82)');
        rootEl.style.setProperty('--xenh-m-np-fg', 'rgb(49, 60, 69)');
        rootEl.style.setProperty('--xenh-m-np-fg-hover', '#0f1419');
        rootEl.style.setProperty('--xenh-m-np-chev', '#536471');
        rootEl.style.setProperty(
          '--xenh-m-np-shadow',
          'inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 0 0 0.5px rgba(15, 20, 25, 0.12), 0 10px 28px -8px rgba(15, 20, 25, 0.32)'
        );
        rootEl.style.setProperty(
          '--xenh-m-np-shadow-hover',
          'inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 0 0 0.5px rgba(15, 20, 25, 0.14), 0 12px 32px -8px rgba(15, 20, 25, 0.38)'
        );
      } else if (theme.mode === 'dim') {
        rootEl.style.setProperty('--xenh-m-np-bg', 'rgba(21, 32, 43, 0.72)');
        rootEl.style.setProperty('--xenh-m-np-bg-hover', 'rgba(30, 39, 50, 0.82)');
        rootEl.style.setProperty('--xenh-m-np-fg', 'rgb(203, 212, 219)');
        rootEl.style.setProperty('--xenh-m-np-fg-hover', '#f7f9f9');
        rootEl.style.setProperty('--xenh-m-np-chev', '#8b98a5');
        rootEl.style.setProperty(
          '--xenh-m-np-shadow',
          'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 0.5px rgba(255, 255, 255, 0.24), 0 2px 24px -4px rgba(255, 255, 255, 0.22)'
        );
        rootEl.style.setProperty(
          '--xenh-m-np-shadow-hover',
          'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 0 0 0.5px rgba(255, 255, 255, 0.3), 0 2px 28px -4px rgba(255, 255, 255, 0.28)'
        );
      } else {
        rootEl.style.setProperty('--xenh-m-np-bg', 'rgba(0, 0, 0, 0.72)');
        rootEl.style.setProperty('--xenh-m-np-bg-hover', 'rgba(20, 20, 20, 0.82)');
        rootEl.style.setProperty('--xenh-m-np-fg', 'rgb(209, 209, 209)');
        rootEl.style.setProperty('--xenh-m-np-fg-hover', '#ffffff');
        rootEl.style.setProperty('--xenh-m-np-chev', '#999999');
        rootEl.style.setProperty(
          '--xenh-m-np-shadow',
          'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 0.5px rgba(255, 255, 255, 0.24), 0 2px 24px -4px rgba(255, 255, 255, 0.28)'
        );
        rootEl.style.setProperty(
          '--xenh-m-np-shadow-hover',
          'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 0 0 0.5px rgba(255, 255, 255, 0.3), 0 2px 28px -4px rgba(255, 255, 255, 0.34)'
        );
      }
    };

    const flushMeasuredHeights = (snap, extraMeasures = null) => {
      if (extraMeasures && extraMeasures.size > 0) {
        for (const [k, h] of extraMeasures.entries()) {
          if (k && h > 40) pendingMeasures.set(k, h);
        }
      }
      if (!stageEl || pendingMeasures.size === 0) return false;
      const inset = getStickyInset();
      const suppressAnchor = scrollingToTopUntil > performance.now();
      const anchor = !suppressAnchor && snap.rawLocalTop > 0 && readingAnchor(snap, inset);
      const res = layout.applyMeasuredHeights(pendingMeasures, expandedKeys);
      pendingMeasures.clear();
      if (!res.changed) return false;
      stageEl.style.height = `${Math.max(240, res.totalHeight)}px`;
      const top = anchor ? layout.resolveAnchorScrollTop(anchor, inset) : null;
      if (top !== null && Math.abs(top - snap.rawLocalTop) >= 1) {
        const scEl = scrollAdapter.getScrollerEl();
        const prevSt = scEl ? scEl.scrollTop || 0 : 0;
        const nextSt = Math.max(0, snap.stageOffsetTop + top);
        if (scEl) {
          scEl.scrollTop = nextSt;
          const actualSt = scEl.scrollTop || 0;
          scrollAdapter.notifyProgrammaticScroll?.(actualSt - prevSt);
          snap.scrollTop = actualSt;
          snap.scrollHeight = scEl.scrollHeight || snap.scrollHeight;
          snap.rawLocalTop = actualSt - snap.stageOffsetTop;
          snap.localTop = Math.max(0, snap.rawLocalTop);
          snap.localBottom = snap.localTop + snap.viewportHeight;
          if (restored) restored.top = snap.rawLocalTop;
        } else {
          if (restored) restored.top = top;
          snap.rawLocalTop = top;
          snap.localTop = Math.max(0, top);
          snap.localBottom = snap.localTop + snap.viewportHeight;
        }
      }
      return true;
    };

    const queueMeasure = (key, height) => {
      if (!key || !(height > 40)) return;
      pendingMeasures.set(key, height);
      scheduleWindowRender();
    };

    const maybePrefetchNextPage = (snapshot) => {
      if (document.hidden || !scrollAdapter) return;
      const meta = store.getMeta();
      if (meta.loading || meta.reachedEnd || meta.error || !meta.bottomCursor) return;
      const snap = snapshot || scrollAdapter.getSnapshot();
      const lState = layout.getState();
      const colRemainingPx = lState.shortestColumnBottom - snap.localBottom;
      const scrollerRemainingPx =
        snap.scrollHeight > 0 ? snap.scrollHeight - (snap.scrollTop + snap.viewportHeight) : colRemainingPx;
      const remainingPx = Math.min(colRemainingPx, scrollerRemainingPx);
      const prefetchDistance = Math.max(
        snap.viewportHeight,
        Math.min(snap.viewportHeight * 3, snap.velocity * 900 + 600)
      );
      if (remainingPx <= prefetchDistance) {
        if (typeof onRequestNextPage === 'function') onRequestNextPage({ fromUserClick: false });
      }
    };

    const syncFooter = () => {
      if (!footerEl) return;
      const meta = store.getMeta();
      const list = store.getEntries();
      const sig = `${meta.loading ? lastLayoutCols + ':' + lastLayoutColWidth : 0}|${meta.error}|${meta.reachedEnd ? 1 : 0}|${meta.bottomCursor}|${meta.homeRefresh}|${list.length}|${getActiveLocale()}`;
      if (footerEl._xenhSig === sig) return;
      footerEl._xenhSig = sig;
      footerEl.setAttribute('role', meta.error || meta.homeRefresh === 'error' || String(meta.homeRefresh || '').startsWith('ratelimit:') ? 'alert' : 'status');
      footerEl.setAttribute('aria-busy', String(meta.loading || meta.homeRefresh === 'loading'));
      footerEl.replaceChildren();

      if (meta.loading) {
        const isInitialLoading = list.length === 0;
        const skeleton = document.createElement('div');
        skeleton.className = `xenh-mc-skeleton${isInitialLoading ? ' is-transition' : ''}`;
        skeleton.setAttribute('aria-hidden', 'true');
        applyMasonryCardMetrics(skeleton, layout, lastLayoutColWidth);
        skeleton.style.setProperty('--mc-cols', String(lastLayoutCols));
        const vpH = (scrollAdapter && scrollAdapter.getSnapshot().viewportHeight) || window.innerHeight || 840;
        const rows = isInitialLoading ? Math.max(2, Math.min(6, Math.ceil(vpH / 240))) : 1;
        const heights = [210, 155, 250, 180, 230, 165, 195, 240];
        for (let r = 0; r < rows; r++) {
          for (let i = 0; i < lastLayoutCols; i++) {
            const cell = document.createElement('div');
            cell.setAttribute('data-col', String(i));
            if (isInitialLoading) {
              cell.style.setProperty('--mc-skel-media-h', `${heights[(r * 3 + i) % heights.length]}px`);
            }
            cell.appendChild(document.createElement('i'));
            skeleton.appendChild(cell);
          }
        }
        footerEl.appendChild(skeleton);
        const txt = document.createElement('div');
        txt.textContent = t('likes_loading');
        footerEl.appendChild(txt);
      } else if (meta.error) {
        const err = document.createElement('div');
        err.textContent = meta.error;
        footerEl.appendChild(err);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'xenh-masonry-tb-btn';
        btn.textContent = t('retry_btn');
        btn.addEventListener('click', () => onRetry && onRetry());
        footerEl.appendChild(btn);
      } else if (list.length === 0) {
        const empty = document.createElement('div');
        empty.textContent =
          t(({
            home: 'masonry_empty_home',
            profile_posts: 'masonry_empty_profile',
            profile_replies: 'masonry_empty_profile',
            profile_reposts: 'masonry_empty_profile',
            profile_highlights: 'masonry_empty_profile',
            profile_articles: 'masonry_empty_profile',
            profile_subs: 'masonry_empty_profile',
            profile_media: 'masonry_empty_profile_media',
            communities: 'masonry_empty_communities',
            community: 'masonry_empty_communities',
            bookmarks: 'masonry_empty_bookmarks',
            search: 'masonry_empty_search',
            quotes: 'masonry_empty_quotes',
            list: 'masonry_empty_list',
            notifications: 'masonry_empty_notifications',
          })[store.getFeedKey().split(':')[0]] || 'likes_empty');
        footerEl.appendChild(empty);
      } else if (meta.reachedEnd) {
        const isHomeFeed = store.getFeedKey().startsWith('home:');
        const end = document.createElement('div');
        end.textContent = isHomeFeed ? t('masonry_home_end') : t('likes_end');
        footerEl.appendChild(end);
        if (isHomeFeed && typeof onRefreshFeed === 'function') {
          const hr = String(meta.homeRefresh || '');
          let statusText = '';
          if (hr === 'loading') statusText = t('likes_loading');
          else if (hr === 'empty') statusText = t('masonry_refresh_empty');
          else if (hr === 'error') statusText = t('likes_net_err');
          else if (hr.startsWith('ratelimit:')) {
            const sec = Math.max(5, Number(hr.slice('ratelimit:'.length)) || 60);
            statusText = t('likes_rl_err', { sec });
          }
          if (statusText) {
            const status = document.createElement('div');
            status.textContent = statusText;
            footerEl.appendChild(status);
          }
          const refBtn = document.createElement('button');
          refBtn.type = 'button';
          refBtn.className = 'xenh-masonry-tb-btn';
          refBtn.textContent = t('masonry_refresh_feed');
          refBtn.disabled = hr === 'loading';
          refBtn.addEventListener('click', () => onRefreshFeed());
          footerEl.appendChild(refBtn);
        }
      } else if (meta.bottomCursor) {
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'xenh-masonry-tb-btn';
        more.textContent = t('likes_load_more');
        more.addEventListener('click', () => onRequestNextPage && onRequestNextPage({ fromUserClick: true }));
        footerEl.appendChild(more);
      }
    };

    const cardRenderer = createMasonryCardRenderer({
      store,
      layout,
      media,
      actions,
      expandedKeys,
      translationCtrl,
      onOpenLightbox: (entryKey, mediaIdx, overrideTweetId) => {
        if (lightbox) lightbox.open(entryKey, mediaIdx, overrideTweetId);
      },
      onToggleExpand: (entryKey, { remount, invalidate } = {}) => {
        pendingMeasures.delete(entryKey);
        const entry = store.getEntry(entryKey);
        if (entry && (remount || invalidate)) layout.invalidate(entry);
        if (remount) {
          const cur = mountedCards.get(entryKey);
          if (cur) destroyCard(entryKey, cur);
          scheduleWindowRender();
        } else {
          const cur = mountedCards.get(entryKey);
          if (cur && cur.el) {
            cur.syncTextOverflow?.();
            queueMeasure(entryKey, cur.el.offsetHeight);
          }
        }
      },
      onPinChange: setPin,
    });

    const batchSyncTextOverflow = (cards) => {
      if (!cards || cards.length === 0) return;
      const toMeasure = [];
      for (let i = 0; i < cards.length; i++) {
        const blocks = cards[i] && cards[i].textBlocks;
        if (!blocks || blocks.length === 0) continue;
        for (let j = 0; j < blocks.length; j++) {
          if (blocks[j].prepareOverflow()) toMeasure.push(blocks[j]);
        }
      }
      if (toMeasure.length === 0) return;
      const results = new Array(toMeasure.length);
      for (let i = 0; i < toMeasure.length; i++) {
        results[i] = toMeasure[i].readOverflow();
      }
      for (let i = 0; i < toMeasure.length; i++) {
        toMeasure[i].commitOverflow(results[i]);
      }
    };

    const syncMountedCardPositions = (snap) => {
      for (const [mKey, mounted] of mountedCards) {
        const item = layout.getItem(mKey);
        if (!item) continue;
        if (mounted.x !== item.x || mounted.y !== item.top) {
          mounted.el.style.transform = `translate3d(${item.x}px, ${item.top}px, 0)`;
          mounted.x = item.x;
          mounted.y = item.top;
        }
        const near = item.bottom >= snap.rawLocalTop && item.top <= snap.rawLocalTop + snap.viewportHeight;
        if (near && !mounted.near) {
          mounted.near = true;
          for (const img of mounted.el.querySelectorAll('img[loading="lazy"]')) {
            img.fetchPriority = 'auto';
            img.loading = 'eager';
          }
        }
      }
    };

    const renderVisibleWindow = () => {
      renderRaf = 0;
      if (!stageEl || !scrollAdapter) return;
      const start = performance.now();
      if (reflowPending) {
        reflowPending = false;
        reflowLayout({ reason: 'resize', preserveAnchor: true, inFrame: true });
      }
      scrollAdapter.ensureConnected();
      const snap = scrollAdapter.getSnapshot();
      flushMeasuredHeights(snap);
      const lState = layout.getState();

      const ahead = Math.min(1320, Math.max(480, snap.viewportHeight * 0.7 + snap.velocity * 140));
      const lead = lastFrameCost > 4 ? Math.max(420, ahead * 0.6) : ahead;
      const back = Math.min(600, lead * 0.55);
      const deltaY = snap.localTop - lastTop;
      if (deltaY > 0.5) lastScrollDirDown = true;
      else if (deltaY < -0.5) lastScrollDirDown = false;
      lastTop = snap.localTop;
      const down = lastScrollDirDown;
      const visible = layout.queryVisible(snap.localTop, snap.localBottom, down ? back : lead, down ? lead : back);
      const wantKeys = new Set();
      for (let i = 0; i < visible.length; i++) wantKeys.add(visible[i].key);
      for (const key of pinnedReasons.keys()) {
        if (isPinned(key) && layout.getItem(key)) wantKeys.add(key);
      }

      // Unmount cards outside window (except pinned)
      for (const [key, mounted] of mountedCards) {
        if (wantKeys.has(key)) continue;
        destroyCard(key, mounted);
      }

      const mountKeysAndSettle = (keysToMount) => {
        const frag = document.createDocumentFragment();
        const newlyMounted = [];
        for (const key of keysToMount) {
          const item = layout.getItem(key);
          if (!item) continue;
          const existing = mountedCards.get(key);
          const near = item.bottom >= snap.rawLocalTop && item.top <= snap.rawLocalTop + snap.viewportHeight;
          if (existing) {
            if (existing.x !== item.x || existing.y !== item.top) {
              existing.el.style.transform = `translate3d(${item.x}px, ${item.top}px, 0)`;
              existing.x = item.x;
              existing.y = item.top;
            }
            if (near && !existing.near) {
              existing.near = true;
              for (const img of existing.el.querySelectorAll('img[loading="lazy"]')) {
                img.fetchPriority = 'auto';
                img.loading = 'eager';
              }
            }
            continue;
          }
          const entry = store.getEntry(key);
          const tweet = entry && entry.tweetId ? store.getTweet(entry.tweetId) : null;
          if (!entry || !tweet) continue;
          const rendered = cardRenderer.renderCard({
            near,
            entry,
            tweet,
            colWidth: lState.colWidth,
          });
          rendered.el.style.transform = `translate3d(${item.x}px, ${item.top}px, 0)`;
          Object.assign(rendered, {
            x: item.x,
            y: item.top,
            near,
            entryRevision: entry.layoutRevision || 0,
            threadSig: Array.isArray(entry.threadTweetIds) ? entry.threadTweetIds.join(',') : '',
            contentSig: computeEntryContentSig(entry),
          });
          mountedCards.set(key, rendered);
          if (!cardsByTweet.has(rendered.tweetId)) cardsByTweet.set(rendered.tweetId, new Set());
          cardsByTweet.get(rendered.tweetId).add(rendered);
          newlyMounted.push({ key, rendered });
          frag.appendChild(rendered.el);
          if (cardRo) cardRo.observe(rendered.el);
          if (cardVisIo) cardVisIo.observe(rendered.el);
        }
        if (frag.childNodes.length === 0) return false;
        stageEl.appendChild(frag);
        const mountedBatch = [];
        for (let i = 0; i < newlyMounted.length; i++) {
          mountedBatch.push(newlyMounted[i].rendered);
        }
        batchSyncTextOverflow(mountedBatch);
        // Measure newly mounted cards synchronously before paint so unmeasured cards
        // never render overlapping and jump 1-2 frames later when ResizeObserver fires.
        const syncMeasures = new Map();
        for (let i = 0; i < newlyMounted.length; i++) {
          const { key, rendered } = newlyMounted[i];
          const h = Math.round(rendered.el.getBoundingClientRect().height || rendered.el.offsetHeight || 0);
          if (h > 40) {
            const cur = layout.getItem(key);
            if (cur && (!cur.measured || cur.height !== h)) {
              syncMeasures.set(key, h);
            }
          }
        }
        if (syncMeasures.size > 0 && flushMeasuredHeights(snap, syncMeasures)) {
          syncMountedCardPositions(snap);
          return true;
        }
        return false;
      };

      const layoutShifted = mountKeysAndSettle(wantKeys);
      if (layoutShifted) {
        // If measured cards were shorter than estimated, mount any cards now inside the visible viewport.
        const inViewNow = layout.queryVisible(snap.localTop, snap.localBottom, 0, 0);
        const missingInView = [];
        for (let i = 0; i < inViewNow.length; i++) {
          if (!mountedCards.has(inViewNow[i].key)) missingInView.push(inViewNow[i].key);
        }
        if (missingInView.length > 0) {
          mountKeysAndSettle(missingInView);
        }
      }

      media.scheduleEvaluate({ velocity: snap.velocity });
      maybePrefetchNextPage(snap);
      lastFrameCost = performance.now() - start;
    };

    const scheduleWindowRender = () => {
      if (!renderRaf) renderRaf = requestAnimationFrame(renderVisibleWindow);
    };

    const unmountAllCards = () => {
      for (const [key, mounted] of mountedCards) destroyCard(key, mounted);
      pendingMeasures.clear();
    };

    let colDividerEls = [];

    const syncColumnDividers = (colCount, colW, mode, hasItems) => {
      if (!stageEl) return;
      const want = hasItems && mode !== 'media' ? Math.max(0, colCount - 1) : 0;
      while (colDividerEls.length > want) {
        const el = colDividerEls.pop();
        if (el) el.remove();
      }
      while (colDividerEls.length < want) {
        const d = markMasonryOwn(document.createElement('div'));
        d.className = 'xenh-masonry-col-divider';
        stageEl.appendChild(d);
        colDividerEls.push(d);
      }
      for (let i = 0; i < colDividerEls.length; i++) {
        colDividerEls[i].style.left = `${(i + 1) * colW}px`;
      }
    };

    const measureNativeNavWidth = (isMaximize) => {
      // New X (x-web) drives its left rail width via --x-sidebar-expanded (0: 72px/80px icon rail, 1: 256px).
      const main = hostEl?.closest('main:not([role])');
      if (main) {
        const shell = main.parentElement?.parentElement;
        const navCol = shell
          ? Array.from(shell.children).find((el) => !el.contains(main) && el.querySelector('nav'))
          : null;
        if (!navCol) return 0;
        try {
          const ncs = getComputedStyle(navCol);
          if (ncs.display === 'none' || ncs.visibility === 'hidden') return 0;
        } catch (_) {}
        const stickyRail = navCol && navCol.firstElementChild;
        const railCls = stickyRail && typeof stickyRail.className === 'string' ? stickyRail.className : '';
        const collapsedW =
          railCls.includes('80px+176px') || (stickyRail && stickyRail.closest('[data-xds-layout="true"]'))
            ? 80
            : 72;
        if (isMaximize) return collapsedW;
        const outerShell = shell && shell.parentElement;
        try {
          const wideVar = outerShell
            ? getComputedStyle(outerShell).getPropertyValue('--x-sidebar-wide').trim()
            : '';
          if (wideVar === '1') {
            return railCls.includes('[--x-sidebar-open:0]') ? collapsedW : 256;
          }
          if (wideVar === '0') return collapsedW;
        } catch (_) {}
        const nav = navCol ? navCol.querySelector('nav:has(a[href="/home"])') || navCol.querySelector('nav') : null;
        const width = nav && !main.contains(nav) && nav.getBoundingClientRect().width;
        return width > 0 ? Math.ceil(width) : 256;
      }
      if (isMaximize) return 62;
      try {
        const hdrInner = document.querySelector('header[role="banner"] > div');
        if (hdrInner) {
          const w = Math.round(hdrInner.getBoundingClientRect().width || 0);
          if (w >= 56 && w <= 340) return w;
        }
      } catch (_) {}
      return 275;
    };

    const detachNavHoverSync = () => {
      if (navHoverEl && navHoverListener) {
        try {
          navHoverEl.removeEventListener('pointerenter', navHoverListener);
        } catch (_) {}
      }
      navHoverEl = null;
    };

    const measureNavTextPx = (text, styleEl, { forceBold = true } = {}) => {
      if (!text) return 0;
      try {
        if (!navMeasureCanvasCtx) {
          const c = document.createElement('canvas');
          navMeasureCanvasCtx = c.getContext('2d');
        }
        if (!navMeasureCanvasCtx) return 0;
        const cs = styleEl ? getComputedStyle(styleEl) : null;
        const fontSize = (cs && cs.fontSize) || '17px';
        const fontFamily =
          (cs && cs.fontFamily) ||
          'TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        const fontStyle = (cs && cs.fontStyle) || 'normal';
        let weight = (cs && cs.fontWeight) || '700';
        if (forceBold) {
          const num = parseInt(weight, 10);
          if (!Number.isFinite(num) || num < 700) weight = '700';
        }
        navMeasureCanvasCtx.font = `${fontStyle} ${weight} ${fontSize} ${fontFamily}`;
        let w = navMeasureCanvasCtx.measureText(text).width;
        const ls = cs ? parseFloat(cs.letterSpacing) : NaN;
        if (Number.isFinite(ls) && ls !== 0 && text.length > 1) {
          w += ls * (text.length - 1);
        }
        return w;
      } catch (_) {
        return 0;
      }
    };

    const resolveNavHoverContainer = () => {
      const main = hostEl?.closest('main:not([role])');
      if (main) {
        const shell = main.parentElement?.parentElement;
        return shell
          ? Array.from(shell.children).find((el) => !el.contains(main) && el.querySelector('nav')) || null
          : null;
      }
      return document.querySelector('header[role="banner"]');
    };

    const measureAdaptiveNavExpandedWidth = (collapsedW) => {
      const main = hostEl?.closest('main:not([role])');
      if (main) {
        const shell = main.parentElement?.parentElement;
        const navCol = shell
          ? Array.from(shell.children).find((el) => !el.contains(main) && el.querySelector('nav'))
          : null;
        const nav = navCol
          ? navCol.querySelector('nav:has(a[href="/home"])') || navCol.querySelector('nav')
          : null;
        if (!nav) return 256;
        let navPadX = 24;
        try {
          const navCs = getComputedStyle(nav);
          const pl = parseFloat(navCs.paddingLeft);
          const pr = parseFloat(navCs.paddingRight);
          if (Number.isFinite(pl) && Number.isFinite(pr)) navPadX = pl + pr;
        } catch (_) {}

        let maxPillW = 0;
        let sampleNativeTextEl = null;
        const items = Array.from(nav.children || []);
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (!item || item.hidden) continue;
          let itemCs = null;
          try {
            itemCs = getComputedStyle(item);
          } catch (_) {}
          if (itemCs && (itemCs.display === 'none' || itemCs.visibility === 'hidden')) continue;

          const isCustomEntry = item.id === 'xenh-nav-entry';
          const pill = isCustomEntry
            ? item.querySelector('.xenh-nav-inner') || item.firstElementChild
            : item.firstElementChild;
          if (!pill) continue;

          let pillPadX = 20;
          try {
            const pillCs = getComputedStyle(pill);
            const pl = parseFloat(pillCs.paddingLeft);
            const pr = parseFloat(pillCs.paddingRight);
            if (Number.isFinite(pl) && Number.isFinite(pr)) pillPadX = pl + pr;
          } catch (_) {}

          let iconW = 28;
          let labelPadX = 32; // x-web expanded label: ps-[20px] + pe-[12px]
          let textEl = null;
          let text = '';

          if (isCustomEntry) {
            const iconSvg = pill.querySelector('svg');
            if (iconSvg) {
              const iw = iconSvg.getBoundingClientRect().width || parseFloat(iconSvg.style.width) || 28;
              if (iw >= 16 && iw <= 40) iconW = Math.round(iw);
            }
            const labelEl = pill.querySelector('.xenh-nav-label');
            text = (labelEl?.textContent || '').trim();
            textEl = labelEl || sampleNativeTextEl || pill;
          } else {
            const iconWrap = pill.children[0];
            const labelWrap = pill.children[1];
            if (iconWrap) {
              const iw = iconWrap.getBoundingClientRect().width || 28;
              if (iw >= 16 && iw <= 40) iconW = Math.round(iw);
            }
            if (labelWrap) {
              try {
                const lwCs = getComputedStyle(labelWrap);
                const lpl = parseFloat(lwCs.paddingLeft);
                const lpr = parseFloat(lwCs.paddingRight);
                if (Number.isFinite(lpl) && Number.isFinite(lpr) && lpl + lpr >= 20) {
                  labelPadX = lpl + lpr;
                }
              } catch (_) {}
              textEl = labelWrap.firstElementChild || labelWrap;
              text = (textEl.textContent || '').trim();
              if (text && !sampleNativeTextEl) sampleNativeTextEl = textEl;
            }
          }

          if (!text) continue;
          const textW = Math.ceil(measureNavTextPx(text, textEl, { forceBold: true }));
          if (textW > 0) {
            maxPillW = Math.max(maxPillW, pillPadX + iconW + labelPadX + textW);
          }
        }

        let composeMinW = 0;
        const composeBtn = navCol.querySelector('#sidebar-compose-post');
        if (composeBtn) {
          try {
            if (getComputedStyle(composeBtn).display !== 'none') {
              const composeTextEl = Array.from(composeBtn.children).find(
                (el) => (el.textContent || '').trim().length > 0
              );
              const composeText = (composeTextEl?.textContent || '').trim();
              if (composeText) {
                const btnCs = getComputedStyle(composeBtn);
                const parentCs = composeBtn.parentElement ? getComputedStyle(composeBtn.parentElement) : null;
                const btnPadX = Math.max(
                  32,
                  (parseFloat(btnCs.paddingLeft) || 24) + (parseFloat(btnCs.paddingRight) || 24)
                );
                const wrapPadX = parentCs
                  ? (parseFloat(parentCs.paddingLeft) || 12) + (parseFloat(parentCs.paddingRight) || 12)
                  : 24;
                composeMinW =
                  wrapPadX +
                  btnPadX +
                  Math.ceil(measureNavTextPx(composeText, composeTextEl, { forceBold: false }));
              }
            }
          } catch (_) {}
        }

        if (maxPillW <= 0) return 256;
        const minW = Math.max((collapsedW || 72) + 64, 136);
        return Math.max(minW, Math.min(256, Math.ceil(Math.max(maxPillW + navPadX + 2, composeMinW))));
      }

      // Classic X: header[role="banner"] nav items
      const header = document.querySelector('header[role="banner"]');
      const nav = header ? header.querySelector('nav[role="navigation"], nav') : null;
      if (!nav) return 275;
      let containerPadX = 16;
      try {
        const innerCol = header.querySelector(':scope > div > div > div');
        if (innerCol) {
          const ics = getComputedStyle(innerCol);
          const pl = parseFloat(ics.paddingLeft);
          const pr = parseFloat(ics.paddingRight);
          if (Number.isFinite(pl) && Number.isFinite(pr)) containerPadX = pl + pr;
        }
      } catch (_) {}

      let maxPillW = 0;
      let hasAnyLabel = false;
      const items = Array.from(nav.children || []);
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item || item.hidden) continue;
        try {
          const ics = getComputedStyle(item);
          if (ics.display === 'none' || ics.visibility === 'hidden') continue;
        } catch (_) {}

        const isCustomEntry = item.id === 'xenh-nav-entry';
        const pill = isCustomEntry
          ? item.querySelector('.xenh-nav-inner') || item.firstElementChild
          : item.firstElementChild;
        if (!pill) continue;

        let labelEl = null;
        if (isCustomEntry) {
          if (!item.classList.contains('is-expanded')) continue;
          labelEl = pill.querySelector('.xenh-nav-label');
        } else {
          const spans = pill.querySelectorAll('span');
          for (let j = 0; j < spans.length; j++) {
            const sp = spans[j];
            if (sp.children.length > 0) continue;
            const txt = (sp.textContent || '').trim();
            if (!txt) continue;
            try {
              const scs = getComputedStyle(sp);
              if (scs.display === 'none') continue;
              const fs = parseFloat(scs.fontSize) || 0;
              if (fs >= 15) {
                labelEl = sp;
                break;
              }
            } catch (_) {}
          }
        }

        const labelText = (labelEl?.textContent || '').trim();
        if (!labelText) continue;
        hasAnyLabel = true;

        const livePillW = Math.ceil(pill.getBoundingClientRect().width || 0);
        const textW = Math.ceil(measureNavTextPx(labelText, labelEl, { forceBold: true }));
        let measuredPillW = 0;
        if (textW > 0) {
          let padX = 36;
          let iconW = 28;
          let gap = 20;
          try {
            const pcs = getComputedStyle(pill);
            const pl = parseFloat(pcs.paddingLeft);
            const pr = parseFloat(pcs.paddingRight);
            if (Number.isFinite(pl) && Number.isFinite(pr) && pl + pr >= 16) padX = pl + pr;
            const g = parseFloat(pcs.columnGap || pcs.gap);
            if (Number.isFinite(g) && g >= 8) gap = g;
          } catch (_) {}
          const svg = pill.querySelector('svg');
          if (svg) {
            const iw = svg.getBoundingClientRect().width || 28;
            if (iw >= 16 && iw <= 40) iconW = Math.round(iw);
          }
          measuredPillW = padX + iconW + gap + textW;
        }
        const bestW = Math.max(livePillW > 64 && livePillW < 268 ? livePillW : 0, measuredPillW);
        if (bestW > 0) maxPillW = Math.max(maxPillW, bestW);
      }

      if (!hasAnyLabel) return collapsedW || 62;
      if (maxPillW <= 0) return 275;
      return Math.max(148, Math.min(275, Math.ceil(maxPillW + containerPadX + 4)));
    };

    const syncNavExpandedWidth = () => {
      const root = document.documentElement;
      const prefs = getPrefs();
      if (prefs.masonryCanvasMode !== 'maximize') {
        root.style.removeProperty('--xenh-masonry-nav-expanded-w');
        detachNavHoverSync();
        return;
      }
      const collapsedW = measureNativeNavWidth(true);
      const expandedW = measureAdaptiveNavExpandedWidth(collapsedW);
      root.style.setProperty('--xenh-masonry-nav-expanded-w', `${expandedW}px`);

      const hoverTarget = resolveNavHoverContainer();
      if (hoverTarget !== navHoverEl) {
        detachNavHoverSync();
        if (hoverTarget) {
          navHoverEl = hoverTarget;
          if (!navHoverListener) {
            navHoverListener = () => {
              if (!rootEl || !rootEl.isConnected) return;
              if (getPrefs().masonryCanvasMode !== 'maximize') return;
              const cw = measureNativeNavWidth(true);
              const ew = measureAdaptiveNavExpandedWidth(cw);
              document.documentElement.style.setProperty('--xenh-masonry-nav-expanded-w', `${ew}px`);
            };
          }
          navHoverEl.addEventListener('pointerenter', navHoverListener, { passive: true });
        }
      }
    };

    const computeShellAndGridGeometry = (prefs, itemCount) => {
      const xwebMain = hostEl?.closest('main:not([role])');
      const scroller = scrollAdapter?.getScrollerEl();
      const mainIsScroller = Boolean(xwebMain && scroller === xwebMain);
      const viewportW = (xwebMain && document.body.clientWidth) ||
        document.documentElement.clientWidth || window.innerWidth || 1280;
      // The fallback x-web scroller reserves its gutters inside the primary column.
      const primaryGutter = mainIsScroller ? xwebMain.offsetWidth - xwebMain.clientWidth : 0;
      const outerGutters = scroller && scroller.tagName !== 'MAIN'
        ? scroller.offsetWidth - scroller.clientWidth
        : 0;
      const isMaximize = prefs.masonryCanvasMode === 'maximize';
      const isStacked = Boolean(
        !xwebMain && scroller && scroller.tagName !== 'MAIN' && getComputedStyle(scroller).flexDirection === 'column'
      );
      const navW = isStacked ? 0 : measureNativeNavWidth(isMaximize);
      const xwebAside = xwebMain ? xwebMain.parentElement?.querySelector(':scope > aside') : null;
      const SCROLLBAR_RESERVE = 18;
      const SIDEBAR_W = xwebMain
        ? viewportW >= 1280
          ? 398
          : 352
        : viewportW >= 1100
          ? 350
          : 290;
      const SIDEBAR_GAP = xwebMain ? 0 : 30;
      const SIDEBAR_TOTAL = SIDEBAR_W + SIDEBAR_GAP;

      const classicSidebarEl = !xwebMain ? document.querySelector('[data-testid="sidebarColumn"]') : null;
      const transitioningKeepSidebar = Boolean(
        lastLayoutSidebarState === true &&
          document.documentElement.classList.contains('xenh-masonry-transitioning')
      );
      // Avoid reading getComputedStyle(classicSidebarEl).display here: our own maximize/narrow CSS sets
      // display:none !important on [data-testid="sidebarColumn"], which would self-lock sidebar restoration.
      const hasNativeSidebar = Boolean(
        !isMaximize &&
          !isStacked &&
          (xwebMain
            ? (xwebAside || transitioningKeepSidebar) && viewportW >= 1024
            : (classicSidebarEl || transitioningKeepSidebar) && viewportW >= 1000)
      );

      const cardPref = clampMasonryCardWidth(prefs.masonryCardWidth);
      const fixedCols = Number(prefs.masonryColumns) || 0;
      const { targetCols, effectiveCols, colW, showSidebar, availFeedW, leftReserveW, rightReserveW } = planMasonryColumns({
        viewportW,
        navW,
        gutter: Math.max(SCROLLBAR_RESERVE, primaryGutter, outerGutters + 2),
        hasNativeSidebar,
        sidebarTotal: SIDEBAR_TOTAL,
        cardPref,
        fixedCols,
        itemCount,
        canvasMode: prefs.masonryCanvasMode,
        prevShowSidebar: lastLayoutSidebarState,
      });
      const gridW = effectiveCols * colW;
      const isFullBleed = !showSidebar && availFeedW - gridW < 24;
      // offsetWidth - clientWidth already includes both borders when main itself is the scroller.
      const primaryOuterW = gridW + (mainIsScroller ? primaryGutter : 2);
      const sidebarW = showSidebar ? SIDEBAR_TOTAL : 0;
      const sideW = Math.max(leftReserveW, rightReserveW);

      return {
        viewportW,
        navW,
        targetCols,
        effectiveCols,
        colW,
        gridW,
        primaryOuterW,
        sidebarW,
        leftReserveW,
        rightReserveW,
        sideW,
        shellW: primaryOuterW + sidebarW,
        isStacked,
        showSidebar,
        isFullBleed,
      };
    };

    const applyShellMetrics = (geom) => {
      const root = document.documentElement;
      const mode = getPrefs().masonryCanvasMode;
      const sig = `${geom.navW}|${geom.primaryOuterW}|${geom.sidebarW}|${geom.leftReserveW}|${geom.rightReserveW}|${geom.shellW}|${geom.isStacked ? 1 : 0}|${geom.showSidebar ? 1 : 0}|${geom.isFullBleed ? 1 : 0}|${mode}`;
      if (sig === lastShellSig) return false;
      lastShellSig = sig;
      root.style.setProperty('--xenh-masonry-nav-w', `${geom.navW}px`);
      root.style.setProperty('--xenh-masonry-primary-w', `${geom.primaryOuterW}px`);
      root.style.setProperty('--xenh-masonry-sidebar-w', `${geom.sidebarW}px`);
      root.style.setProperty('--xenh-masonry-left-w', `${geom.leftReserveW}px`);
      root.style.setProperty('--xenh-masonry-right-w', `${geom.rightReserveW}px`);
      root.style.setProperty('--xenh-masonry-side-w', `${geom.sideW}px`);
      root.style.setProperty('--xenh-masonry-shell-w', `${geom.shellW}px`);
      root.classList.toggle('xenh-masonry-stacked', geom.isStacked);
      root.classList.toggle('xenh-masonry-show-sidebar', geom.showSidebar);
      root.classList.toggle('xenh-masonry-full-bleed', geom.isFullBleed);
      syncNavExpandedWidth();
      return true;
    };

    const reflowLayout = ({ reason = 'auto', force = false, preserveAnchor = true, scrollToTop = false, inFrame = false, paintNow = false } = {}) => {
      if (!stageEl || !stageWrap || !scrollAdapter) return;
      if (!scrollAdapter.isAttached()) scrollAdapter.ensureConnected();
      const entries = store.getEntries('all');
      const hasItems = entries.length > 0;
      const prefs = getPrefs();
      const curFeedKey = store.getFeedKey();
      const curAccountUid = store.getAccountUid();
      const layoutCount = layout.getState().itemCount;

      // Fast append path: shell geometry and column count are invariant to itemCount.
      const canFastAppend =
        reason === 'append' &&
        !force &&
        !geometryDirty &&
        hasItems &&
        lastHasItems &&
        curFeedKey === lastLayoutFeedKey &&
        entries.length > layoutCount &&
        lastLayoutCols > 0 &&
        prefs.masonryCardWidth === lastCardWidthPref &&
        prefs.masonryCanvasMode === lastCanvasMode &&
        (Number(prefs.masonryColumns) || 0) === (Number(lastLayoutFixedCols) || 0);

      if (canFastAppend) {
        const res = layout.appendEntries({
          entries: entries.slice(layoutCount),
          getTweet: store.getTweet,
          expandedKeys,
        });
        stageEl.classList.toggle('is-empty', false);
        stageEl.style.height = `${Math.max(240, res.totalHeight)}px`;
        syncFooter();
        if (lastLayoutShowSidebar) scrollAdapter.syncSidebar?.();
        if (!inFrame) scheduleWindowRender();
        return;
      }

      if (force) invalidateStickyInset();
      const geom = computeShellAndGridGeometry(prefs, entries.length);
      const widthChanged = Math.abs(geom.gridW - lastLayoutWidth) >= 2;
      const needsFullReflow =
        force ||
        hasItems !== lastHasItems ||
        curFeedKey !== lastLayoutFeedKey ||
        widthChanged ||
        geom.effectiveCols !== lastLayoutCols ||
        geom.colW !== lastLayoutColWidth ||
        geom.showSidebar !== lastLayoutShowSidebar ||
        prefs.masonryCardWidth !== lastCardWidthPref ||
        prefs.masonryCanvasMode !== lastCanvasMode ||
        (Number(prefs.masonryColumns) || 0) !== (Number(lastLayoutFixedCols) || 0);

      // Capture reading anchor BEFORE mutating shell CSS widths so old stageOffsetTop/stickyInset match.
      let anchor = null;
      if (needsFullReflow && preserveAnchor && !scrollToTop) {
        const preStickyInset = getStickyInset();
        const preSnap = scrollAdapter.getSnapshot();
        if (preSnap.rawLocalTop + preStickyInset > 0) {
          anchor = readingAnchor(preSnap, preStickyInset);
        }
      }

      const shellChanged = applyShellMetrics(geom);
      geometryDirty = false;
      lastLayoutSidebarState = geom.showSidebar;
      if (force || shellChanged || needsFullReflow || reason !== 'resize') {
        applyCanvasClasses();
        markHostAncestors();
        if (widthChanged || shellChanged) syncMarkedTabBars({ force: true });
      }

      if (needsFullReflow) {
        const cardWidthChanged = geom.colW !== lastLayoutColWidth;

        const res = layout.layoutAll({
          entries,
          getTweet: store.getTweet,
          containerWidth: geom.gridW,
          columnCount: geom.effectiveCols,
          colWidth: geom.colW,
          offsetX: 0,
          expandedKeys,
        });
        lastLayoutWidth = geom.gridW;
        lastLayoutCols = res.columnCount;
        lastLayoutTargetCols = geom.targetCols;
        lastLayoutColWidth = res.colWidth;
        lastLayoutShowSidebar = geom.showSidebar;
        lastLayoutFeedKey = curFeedKey;
        lastLayoutAccountUid = curAccountUid;
        lastHasItems = hasItems;
        lastCardWidthPref = prefs.masonryCardWidth;
        lastCanvasMode = prefs.masonryCanvasMode;
        lastLayoutFixedCols = Number(prefs.masonryColumns) || 0;
        stageEl.classList.toggle('is-empty', !hasItems);
        stageEl.style.height = hasItems ? `${Math.max(240, res.totalHeight)}px` : '0px';
        syncColumnDividers(res.columnCount, res.colWidth, 'all', hasItems);

        if (cardWidthChanged) {
          pendingMeasures.clear();
          for (const mounted of mountedCards.values()) {
            if (typeof mounted.updateWidth === 'function') {
              mounted.updateWidth(res.colWidth);
            } else {
              mounted.el.style.width = `${res.colWidth}px`;
            }
            if (!cardRo) queueMeasure(mounted.el.getAttribute('data-xenh-mc-key'), mounted.el.offsetHeight);
          }
        }
        if (widthChanged || shellChanged) {
          invalidateStickyInset();
          scrollAdapter.measureStageOffset();
        }
        if (scrollToTop) {
          restored = null;
          scrollingToTopUntil = 0;
          lastScrollDirDown = true;
          lastTop = 0;
          scrollAdapter.setScrollTop(0);
        } else if (anchor) {
          const nextStickyInset = getStickyInset();
          const nextLocalTop = layout.resolveAnchorScrollTop(anchor, nextStickyInset);
          if (nextLocalTop !== null) {
            scrollAdapter.setLocalScrollTop(nextLocalTop);
            restored = { anchor, top: nextLocalTop };
          }
        }
      } else if (entries.length > layoutCount) {
        const res = layout.appendEntries({
          entries: entries.slice(layoutCount),
          getTweet: store.getTweet,
          expandedKeys,
        });
        stageEl.classList.toggle('is-empty', !hasItems);
        stageEl.style.height = hasItems ? `${Math.max(240, res.totalHeight)}px` : '0px';
      }

      syncFooter();
      if (geom.showSidebar) scrollAdapter.syncSidebar?.(scrollToTop ? { reset: true } : undefined);
      if (!inFrame) {
        if (paintNow && hasItems) {
          if (renderRaf) {
            cancelAnimationFrame(renderRaf);
            renderRaf = 0;
          }
          renderVisibleWindow();
        } else {
          scheduleWindowRender();
        }
      }
    };

    const mount = (nextHostEl) => {
      if (!nextHostEl) return;
      if (rootEl && rootEl.isConnected && hostEl === nextHostEl) {
        applyCanvasClasses();
        syncThemeVars();
        scrollAdapter && scrollAdapter.ensureConnected();
        return;
      }
      dispose({ restoreWindowScroll: false, preserveCanvas: true });
      hostEl = nextHostEl;
      ensureMasonryStyles();
      applyCanvasClasses();

      rootEl = markMasonryOwn(document.createElement('div'));
      rootEl.className = `xenh-masonry-root${emptyNativeMode ? ' is-empty-native' : ''}`;
      if (transitionFloorPx > 0) rootEl.style.minHeight = `${transitionFloorPx}px`;
      syncThemeVars();

      newPostsSlot = markMasonryOwn(document.createElement('div'));
      newPostsSlot.className = 'xenh-masonry-newposts-slot';
      rootEl.appendChild(newPostsSlot);

      stageWrap = markMasonryOwn(document.createElement('div'));
      stageWrap.className = 'xenh-masonry-stage-wrap';
      stageEl = markMasonryOwn(document.createElement('div'));
      stageEl.className = 'xenh-masonry-stage';
      stageEl.style.overflowAnchor = 'none';
      stageWrap.appendChild(stageEl);
      rootEl.appendChild(stageWrap);

      footerEl = markMasonryOwn(document.createElement('div'));
      footerEl.className = 'xenh-masonry-footer';
      footerEl.setAttribute('role', 'status');
      rootEl.appendChild(footerEl);

      hostEl.replaceChildren(rootEl);

      themeObserver = new MutationObserver(() => {
        if (rootEl && getThemePalette().mode !== rootEl.dataset.theme) syncThemeVars();
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      themeObserver.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });

      lightbox = createSplitLightbox({
        store,
        media,
        actions,
        cardRenderer,
        translationCtrl,
        onPinChange: setPin,
      });

      if (typeof ResizeObserver === 'function') {
        cardRo = new ResizeObserver((roEntries) => {
          const cardsToSync = [];
          const heights = [];
          for (let i = 0; i < roEntries.length; i++) {
            const el = roEntries[i].target;
            const k = el && el.getAttribute('data-xenh-mc-key');
            const mounted = k ? mountedCards.get(k) : null;
            if (!mounted || mounted.el !== el) continue;
            cardsToSync.push(mounted);
            const h = Math.round(roEntries[i].borderBoxSize?.[0]?.blockSize || el.getBoundingClientRect().height || el.offsetHeight || 0);
            if (h > 40) heights.push([k, h]);
          }
          if (cardsToSync.length > 0) batchSyncTextOverflow(cardsToSync);
          for (let i = 0; i < heights.length; i++) {
            const [k, h] = heights[i];
            const curItem = layout.getItem(k);
            if (!curItem || !curItem.measured || curItem.height !== h) {
              queueMeasure(k, h);
            }
          }
        });
      }

      if (typeof MutationObserver === 'function' && stageEl) {
        const flushDirtyTextCards = () => {
          textMutRaf = 0;
          if (!stageEl || dirtyTextKeys.size === 0) return;
          const keys = Array.from(dirtyTextKeys);
          dirtyTextKeys.clear();
          const activeCards = [];
          for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            const mounted = mountedCards.get(k);
            if (!mounted || !mounted.el || !mounted.el.isConnected) continue;
            activeCards.push({ k, mounted });
          }
          if (activeCards.length === 0) return;
          batchSyncTextOverflow(activeCards.map((x) => x.mounted));
          for (let i = 0; i < activeCards.length; i++) {
            const { k, mounted } = activeCards[i];
            const h = Math.round(mounted.el.offsetHeight || 0);
            const curItem = layout.getItem(k);
            if (h > 40 && (!curItem || Math.abs(h - curItem.height) >= 2)) {
              const entry = store.getEntry(k);
              if (entry) layout.invalidate(entry);
              queueMeasure(k, h);
            }
          }
        };
        textMutObserver = new MutationObserver((records) => {
          let found = false;
          for (let i = 0; i < records.length; i++) {
            const tgt = records[i].target;
            const el = tgt && tgt.nodeType === 1 ? tgt : tgt && tgt.parentElement;
            if (!el || typeof el.closest !== 'function') continue;
            if (!el.closest('[data-xenh-text-role]')) continue;
            const cardEl = el.closest('.xenh-masonry-card');
            const k = cardEl && cardEl.getAttribute('data-xenh-mc-key');
            if (k && mountedCards.has(k)) {
              dirtyTextKeys.add(k);
              found = true;
            }
          }
          if (found && !textMutRaf) textMutRaf = requestAnimationFrame(flushDirtyTextCards);
        });
        textMutObserver.observe(stageEl, { childList: true, subtree: true, characterData: true });
      }

      scrollAdapter = createElementScrollAdapter({
        getScroller: () => resolveMasonryScrollerEl(),
        getStage: () => stageEl,
        onScroll: () => {
          scheduleWindowRender();
          scheduleDynamicVisibilitySync();
        },
        onResize: () => {
          invalidateStickyInset();
          geometryDirty = true;
          reflowPending = true;
          scheduleWindowRender();
        },
      });
      scrollAdapter.attach();

      if (typeof IntersectionObserver === 'function' && footerEl) {
        try {
          const scEl = scrollAdapter.getScrollerEl();
          footerIo = new IntersectionObserver(
            (ioEntries) => {
              for (let i = 0; i < ioEntries.length; i++) {
                if (ioEntries[i].isIntersecting) {
                  maybePrefetchNextPage();
                  break;
                }
              }
            },
            { root: scEl || null, rootMargin: '800px 0px', threshold: 0 }
          );
          footerIo.observe(footerEl);
        } catch (_) {}
      }

      if (
        typeof IntersectionObserver === 'function' &&
        (typeof onCardImpression === 'function' || typeof onCardLinger === 'function')
      ) {
        try {
          const scEl = scrollAdapter.getScrollerEl();
          cardVisIo = new IntersectionObserver(
            (ioEntries) => {
              for (let i = 0; i < ioEntries.length; i++) {
                const ioe = ioEntries[i];
                const el = ioe.target;
                const key = el && el.getAttribute ? el.getAttribute('data-xenh-mc-key') : '';
                if (!key) continue;
                const rectH = ioe.boundingClientRect ? ioe.boundingClientRect.height : 0;
                const interH = ioe.intersectionRect ? ioe.intersectionRect.height : 0;
                const vpH = (ioe.rootBounds && ioe.rootBounds.height) || window.innerHeight || 800;
                const visibleEnough =
                  ioe.isIntersecting &&
                  (ioe.intersectionRatio >= 0.5 ||
                    (rectH > 0 && interH >= Math.min(rectH * 0.5, vpH * 0.4)));
                if (visibleEnough) {
                  beginCardVisibility(key);
                } else if (activeVisibleCards.has(key)) {
                  finishCardVisibility(key, { flush: true });
                }
              }
            },
            { root: scEl || null, threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5] }
          );
          cardVisChangeHandler = () => {
            if (document.visibilityState === 'hidden') {
              flushAllVisibleCards({ flush: true });
            } else if (cardVisIo && rootEl && rootEl.isConnected) {
              for (const mounted of mountedCards.values()) {
                try {
                  cardVisIo.unobserve(mounted.el);
                  cardVisIo.observe(mounted.el);
                } catch (_) {}
              }
            }
          };
          document.addEventListener('visibilitychange', cardVisChangeHandler);
        } catch (_) {}
      }

      homeNavClickHandler = (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (!/^\/home\/?$/i.test(location.pathname || '')) return;
        if (hasNativeOverlayDialog() || lightbox?.isOpen?.()) return;
        const tgt = e.target;
        const link = tgt && typeof tgt.closest === 'function' ? tgt.closest('a[href="/home"]') : null;
        if (!link) return;
        if (link.closest('main, #xenh-masonry-host, #xenh-profile-likes-feed, article, section, [role="dialog"]')) {
          return;
        }
        const sc = scrollAdapter?.getScrollerEl();
        if (!sc || !sc.isConnected) return;
        if ((sc.scrollTop || 0) > 20) {
          e.preventDefault();
          scrollToTop();
        } else if (typeof onRefreshFeed === 'function') {
          e.preventDefault();
          onRefreshFeed();
        }
      };
      document.addEventListener('click', homeNavClickHandler, true);

      selectionListener = () => {
        try {
          const sel = window.getSelection();
          const anchorNode = sel && !sel.isCollapsed ? sel.anchorNode : null;
          const cardEl =
            anchorNode && anchorNode.nodeType === 1
              ? anchorNode.closest('.xenh-masonry-card')
              : anchorNode && anchorNode.parentElement
                ? anchorNode.parentElement.closest('.xenh-masonry-card')
                : null;
          const selKey = cardEl ? cardEl.getAttribute('data-xenh-mc-key') : '';
          for (const k of Array.from(pinnedReasons.keys())) {
            if (k !== selKey) setPin(k, 'selection', false);
          }
          if (selKey) setPin(selKey, 'selection', true);
        } catch (_) {}
      };
      document.addEventListener('selectionchange', selectionListener);

      unsubStore = store.subscribe((ev) => {
        if (!ev) return;
        if (ev.type === 'viewer') {
          for (const m of cardsByTweet.get(ev.tweetId) || []) m.syncViewer();
          return;
        }
        if (ev.type === 'filter') {
          if (lightbox?.isOpen?.()) {
            const curKey = lightbox.getCurrentEntryKey?.() || '';
            if (curKey && !store.getEntry(curKey)) {
              lightbox.close({ immediate: true, navigateBack: false });
            }
          }
          for (const [k, mounted] of Array.from(mountedCards.entries())) {
            if (!store.getEntry(k)) destroyCard(k, mounted);
          }
          lastRenderedStoreVersion = store.getVersion();
          reflowLayout({ reason: 'filter', force: true, preserveAnchor: true, paintNow: true });
        } else if (ev.type === 'reset' || ev.type === 'replace') {
          const forceTop = scrollToTopOnNextUpdate;
          scrollToTopOnNextUpdate = false;
          const sameFeedReplace =
            ev.type === 'replace' &&
            Boolean(lastLayoutFeedKey) &&
            store.getFeedKey() === lastLayoutFeedKey &&
            store.getAccountUid() === lastLayoutAccountUid;
          if (!sameFeedReplace) {
            resetCardVisibilityState();
          }
          restored = null;
          lightbox?.close({ immediate: true, navigateBack: false });
          // Keep measured heightCache across tab/page switches (keys already include entryKey + colWidth + expanded + revision);
          // only wipe on explicit full reset (account/config change).
          if (ev.type === 'reset') layout.clearHeightCache();
          if (sameFeedReplace) {
            // Preserve unchanged mounted cards on same-feed replace (e.g. refresh / dismiss / undo)
            // so already-decoded images and videos do not flash, while rebuilding any card whose content or mask changed.
            for (const [k, mounted] of Array.from(mountedCards.entries())) {
              const nextEntry = store.getEntry(k);
              const nextThreadSig = nextEntry && Array.isArray(nextEntry.threadTweetIds)
                ? nextEntry.threadTweetIds.join(',')
                : '';
              const nextRev = nextEntry ? nextEntry.layoutRevision || 0 : -1;
              const nextContentSig = nextEntry ? computeEntryContentSig(nextEntry) : '';
              if (
                !nextEntry ||
                mounted.tweetId !== nextEntry.tweetId ||
                mounted.threadSig !== nextThreadSig ||
                mounted.entryRevision !== nextRev ||
                mounted.contentSig !== nextContentSig
              ) {
                destroyCard(k, mounted);
              } else {
                mounted.syncViewer();
                const visRec = activeVisibleCards.get(k);
                if (visRec) {
                  visRec.entry = nextEntry;
                  visRec.tweet = store.getTweet(nextEntry.tweetId) || visRec.tweet;
                  visRec.position = store.getEntryOrderIndex ? store.getEntryOrderIndex(k) : visRec.position;
                }
              }
            }
            for (const k of Array.from(activeVisibleCards.keys())) {
              if (!mountedCards.has(k)) finishCardVisibility(k, { flush: true });
            }
            pruneStaleVisibilitySets();
          } else {
            unmountAllCards();
          }
          lastRenderedStoreVersion = store.getVersion();
          if (!preserveSidebarOnReplace) {
            scrollAdapter?.syncSidebar?.({ reset: true });
          } else {
            scrollAdapter?.syncSidebar?.();
          }
          reflowLayout({ reason: 'replace', force: true, preserveAnchor: false, scrollToTop: forceTop, paintNow: true });
        } else if (ev.type === 'prepend') {
          const forceTop = scrollToTopOnNextUpdate;
          scrollToTopOnNextUpdate = false;
          if (Array.isArray(ev.updatedKeys) && ev.updatedKeys.length > 0) {
            for (let ui = 0; ui < ev.updatedKeys.length; ui++) {
              const uk = ev.updatedKeys[ui];
              pendingMeasures.delete(uk);
              const uEntry = store.getEntry(uk);
              if (uEntry) layout.invalidate(uEntry);
              const curCard = mountedCards.get(uk);
              if (curCard) destroyCard(uk, curCard);
            }
          }
          lastRenderedStoreVersion = store.getVersion();
          reflowLayout({ reason: 'prepend', force: true, preserveAnchor: !forceTop, scrollToTop: forceTop, paintNow: true });
        } else if (ev.type === 'append') {
          const hasUpdates = Array.isArray(ev.updatedKeys) && ev.updatedKeys.length > 0;
          if (hasUpdates) {
            for (let ui = 0; ui < ev.updatedKeys.length; ui++) {
              const uk = ev.updatedKeys[ui];
              pendingMeasures.delete(uk);
              const uEntry = store.getEntry(uk);
              if (uEntry) layout.invalidate(uEntry);
              const curCard = mountedCards.get(uk);
              if (curCard) destroyCard(uk, curCard);
            }
          }
          lastRenderedStoreVersion = store.getVersion();
          reflowLayout({ reason: 'append', force: hasUpdates, preserveAnchor: hasUpdates });
        } else if (ev.type === 'meta') {
          lastRenderedStoreVersion = store.getVersion();
          syncFooter();
        }
      });

      lastRenderedStoreVersion = store.getVersion();
      reflowLayout({ reason: 'mount', force: true, preserveAnchor: false, paintNow: true });
      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
        document.fonts.ready.then(() => {
          if (rootEl && rootEl.isConnected) syncNavExpandedWidth();
        });
      }
    };

    const dispose = ({ restoreWindowScroll = true, preserveCanvas = false } = {}) => {
      detachNavHoverSync();
      themeObserver?.disconnect();
      themeObserver = null;
      if (renderRaf) {
        cancelAnimationFrame(renderRaf);
        renderRaf = 0;
      }
      reflowPending = false;
      lastTop = lastFrameCost = 0;
      lastScrollDirDown = true;
      scrollToTopOnNextUpdate = false;
      if (lightbox) {
        lightbox.close({ immediate: true, navigateBack: false });
        lightbox = null;
      }
      actions.cancelReply();
      actions.closePopover();
      colDividerEls = [];
      if (selectionListener) {
        document.removeEventListener('selectionchange', selectionListener);
        selectionListener = null;
      }
      if (unsubStore) {
        unsubStore();
        unsubStore = null;
      }
      unmountAllCards();
      if (cardRo) {
        try {
          cardRo.disconnect();
        } catch (_) {}
        cardRo = null;
      }
      if (textMutRaf) {
        cancelAnimationFrame(textMutRaf);
        textMutRaf = 0;
      }
      dirtyTextKeys.clear();
      if (textMutObserver) {
        try {
          textMutObserver.disconnect();
        } catch (_) {}
        textMutObserver = null;
      }
      if (footerIo) {
        try {
          footerIo.disconnect();
        } catch (_) {}
        footerIo = null;
      }
      resetCardVisibilityState();
      if (cardVisChangeHandler) {
        document.removeEventListener('visibilitychange', cardVisChangeHandler);
        cardVisChangeHandler = null;
      }
      if (homeNavClickHandler) {
        document.removeEventListener('click', homeNavClickHandler, true);
        homeNavClickHandler = null;
      }
      if (cardVisIo) {
        try {
          cardVisIo.disconnect();
        } catch (_) {}
        cardVisIo = null;
      }
      if (scrollAdapter) {
        scrollAdapter.detach({ restoreWindowScroll, preserveLock: preserveCanvas });
        scrollAdapter = null;
      }
      if (!preserveCanvas) {
        clearCanvasClasses();
        layout.clearHeightCache();
      }
      layout.layoutAll({ entries: [] });
      pinnedReasons.clear();
      expandedKeys.clear();
      restored = null;
      if (rootEl) {
        rootEl.remove();
        rootEl = null;
      }
      hostEl = null;
      newPostsSlot = null;
      stageWrap = null;
      stageEl = null;
      footerEl = null;
      lastLayoutWidth = 0;
      lastLayoutCols = 0;
      lastLayoutTargetCols = 0;
      lastLayoutColWidth = 0;
      lastLayoutShowSidebar = false;
      lastLayoutSidebarState = null;
      if (!preserveCanvas) emptyNativeMode = false;
      lastLayoutFeedKey = '';
      lastLayoutAccountUid = '';
      lastHasItems = false;
      geometryDirty = true;
      lastCanvasMode = '';
      lastLayoutFixedCols = -1;
      lastRenderedStoreVersion = -1;
      transitionFloorPx = 0;
      preserveSidebarOnReplace = false;
      invalidateStickyInset();
    };

    const setNewPostsNotice = ({ count = 0, showGeneric = false, refreshing = false, avatars = [], onApply = null } = {}) => {
      if (!newPostsSlot) return;
      const n = Math.max(0, Math.floor(Number(count) || 0));
      const prevSlotH = newPostsSlot.offsetHeight || 0;
      const syncSlotHeightDelta = () => {
        const nextSlotH = newPostsSlot.offsetHeight || 0;
        if (nextSlotH === prevSlotH) return;
        scrollAdapter?.measureStageOffset();
        const sc = scrollAdapter?.getScrollerEl();
        if (sc && sc.isConnected && sc.scrollTop > 0) {
          const delta = nextSlotH - prevSlotH;
          const prevSt = sc.scrollTop;
          sc.scrollTop = Math.max(0, prevSt + delta);
          scrollAdapter.notifyProgrammaticScroll?.(sc.scrollTop - prevSt);
        }
      };

      if (n <= 0 && !showGeneric && !refreshing) {
        if (newPostsSlot.childNodes.length > 0) {
          newPostsSlot._xenhSig = '';
          newPostsSlot.replaceChildren();
          syncSlotHeightDelta();
        }
        return;
      }

      const stickyTop = getStickyInset() + 8;
      newPostsSlot.style.setProperty('--xenh-masonry-sticky-top', `${stickyTop}px`);

      if (n <= 0 && !showGeneric && refreshing) {
        const refLabel = t('likes_loading');
        const sig = `refreshing|${refLabel}`;
        if (newPostsSlot._xenhSig === sig && newPostsSlot.childNodes.length > 0) return;
        newPostsSlot._xenhSig = sig;
        newPostsSlot.replaceChildren();
        const pill = markMasonryOwn(document.createElement('div'));
        pill.className = 'xenh-masonry-newposts-pill is-refreshing';
        pill.setAttribute('role', 'status');
        pill.setAttribute('aria-live', 'polite');
        const spin = document.createElement('span');
        spin.className = 'xenh-masonry-newposts-spin';
        spin.setAttribute('aria-hidden', 'true');
        const txt = document.createElement('span');
        txt.className = 'xenh-masonry-newposts-label';
        txt.textContent = refLabel;
        pill.append(spin, txt);
        newPostsSlot.appendChild(pill);
        syncSlotHeightDelta();
        return;
      }

      const label = n > 0 ? t('masonry_new_posts_n', { n }) : t('masonry_new_posts_generic');
      const faceUrls = Array.isArray(avatars) ? avatars.filter(Boolean).slice(0, 3) : [];
      const facesSig = faceUrls.join(',');
      const sig = `${n}|${showGeneric ? 1 : 0}|${label}|${facesSig}`;
      const existingBtn = newPostsSlot.firstElementChild;
      if (newPostsSlot._xenhSig === sig && existingBtn && !existingBtn.classList?.contains('is-refreshing')) {
        existingBtn._xenhOnApply = onApply;
        return;
      }
      newPostsSlot._xenhSig = sig;

      const buildFacesEl = () => {
        const faces = document.createElement('span');
        faces.className = 'xenh-masonry-newposts-faces';
        faces.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < faceUrls.length; i++) {
          const item = document.createElement('span');
          item.className = 'xenh-masonry-newposts-face';
          const img = document.createElement('img');
          img.src = faceUrls[i];
          img.alt = '';
          img.decoding = 'async';
          img.loading = 'eager';
          item.appendChild(img);
          faces.appendChild(item);
        }
        return faces;
      };

      // Update the existing pill in-place so count/avatar refreshes never replay the entrance animation.
      if (
        existingBtn &&
        existingBtn.classList?.contains('xenh-masonry-newposts-pill') &&
        !existingBtn.classList.contains('is-refreshing')
      ) {
        existingBtn._xenhOnApply = onApply;
        const lblEl = existingBtn.querySelector('.xenh-masonry-newposts-label');
        if (lblEl) lblEl.textContent = label;
        if (existingBtn._xenhFacesSig !== facesSig) {
          existingBtn._xenhFacesSig = facesSig;
          const oldFaces = existingBtn.querySelector('.xenh-masonry-newposts-faces');
          if (faceUrls.length > 0) {
            const nextFaces = buildFacesEl();
            if (oldFaces) oldFaces.replaceWith(nextFaces);
            else if (lblEl) existingBtn.insertBefore(nextFaces, lblEl);
            else existingBtn.appendChild(nextFaces);
          } else if (oldFaces) {
            oldFaces.remove();
          }
        }
        syncSlotHeightDelta();
        return;
      }

      newPostsSlot.replaceChildren();
      const pill = markMasonryOwn(document.createElement('button'));
      pill.type = 'button';
      pill.className = 'xenh-masonry-newposts-pill';
      pill.setAttribute('data-xenh-masonry-newposts', '1');
      pill._xenhFacesSig = facesSig;
      const chevWrap = document.createElement('span');
      chevWrap.className = 'xenh-masonry-newposts-chev';
      chevWrap.setAttribute('aria-hidden', 'true');
      chevWrap.appendChild(createSvgIcon(ICONS.chevronUp, '20px'));
      pill.appendChild(chevWrap);
      if (faceUrls.length > 0) {
        pill.appendChild(buildFacesEl());
      }
      const txt = document.createElement('span');
      txt.className = 'xenh-masonry-newposts-label';
      txt.textContent = label;
      pill.appendChild(txt);
      pill._xenhOnApply = onApply;
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (typeof pill._xenhOnApply === 'function') pill._xenhOnApply();
      });
      newPostsSlot.appendChild(pill);
      syncSlotHeightDelta();
    };

    const scrollToTop = () => {
      if (!scrollAdapter) return;
      const sc = scrollAdapter.getScrollerEl();
      if (sc && sc.isConnected) {
        const reduced = prefersReducedMotion();
        scrollingToTopUntil = reduced ? 0 : performance.now() + 700;
        try {
          sc.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        } catch (_) {
          sc.scrollTop = 0;
        }
      }
      scheduleWindowRender();
    };

    return {
      mount,
      dispose,
      reflowLayout,
      scheduleReflow: () => {
        geometryDirty = true;
        reflowPending = true;
        scheduleWindowRender();
      },
      syncThemeVars,
      syncNavExpandedWidth,
      syncShellDecorations,
      setNewPostsNotice,
      scrollToTop,
      isMounted: () => Boolean(rootEl && rootEl.isConnected),
      getHostEl: () => hostEl,
      getScrollMetrics: () => {
        if (!scrollAdapter || !rootEl || !rootEl.isConnected) return null;
        scrollAdapter.ensureConnected();
        scrollAdapter.measureStageOffset();
        invalidateStickyInset();
        const stickyInset = getStickyInset();
        const snap = scrollAdapter.getSnapshot();
        return {
          scrollTop: snap.scrollTop,
          stageOffsetTop: snap.stageOffsetTop,
          stickyInset,
          viewportHeight: snap.viewportHeight,
          rawLocalTop: snap.rawLocalTop,
        };
      },
      setScrollTop: (absTop) => {
        if (!scrollAdapter || !rootEl || !rootEl.isConnected) return 0;
        scrollAdapter.ensureConnected();
        const actual = scrollAdapter.setScrollTop(absTop);
        scheduleWindowRender();
        return actual;
      },
      setTransitionFloor: (minPx) => {
        transitionFloorPx = Math.max(0, Math.round(Number(minPx) || 0));
        if (rootEl) rootEl.style.minHeight = transitionFloorPx > 0 ? `${transitionFloorPx}px` : '';
      },
      clearTransitionFloor: () => {
        if (transitionFloorPx <= 0 && (!rootEl || !rootEl.style.minHeight)) return;
        transitionFloorPx = 0;
        if (rootEl) rootEl.style.minHeight = '';
      },
      setPreserveSidebarOnReplace: (on) => {
        preserveSidebarOnReplace = Boolean(on);
      },
      setScrollToTopOnNextUpdate: (on) => {
        scrollToTopOnNextUpdate = Boolean(on);
      },
      setEmptyNativeMode: (on) => {
        const next = Boolean(on);
        if (emptyNativeMode === next && (!rootEl || rootEl.classList.contains('is-empty-native') === next)) {
          return;
        }
        emptyNativeMode = next;
        if (rootEl) rootEl.classList.toggle('is-empty-native', next);
      },
      isEmptyNativeMode: () => emptyNativeMode,
      captureCurrentAnchor: () => {
        if (!scrollAdapter || !rootEl || !rootEl.isConnected) return null;
        const stickyInset = getStickyInset();
        const snap = scrollAdapter.getSnapshot();
        if (snap.rawLocalTop + stickyInset <= 0) return null;
        return readingAnchor(snap, stickyInset);
      },
      restoreAnchor: (anchor) => {
        if (!anchor || !scrollAdapter || !rootEl || !rootEl.isConnected) return false;
        const nextLocalTop = layout.resolveAnchorScrollTop(anchor, getStickyInset());
        if (nextLocalTop === null) return false;
        scrollAdapter.setLocalScrollTop(nextLocalTop);
        restored = { anchor, top: nextLocalTop };
        scheduleWindowRender();
        return true;
      },
      getRenderedStoreVersion: () => lastRenderedStoreVersion,
      getDebugStats: () => ({
        mountedCards: mountedCards.size,
        pinnedCount: pinnedReasons.size,
        layout: layout.getState(),
        media: media.getStats(),
        scroll: scrollAdapter ? scrollAdapter.getSnapshot() : null,
      }),
    };
  }

  // ---- Phase 1B, Phase 2 & Phase 3: Multi-Route Timeline Adapters, Redux Hydrator & Classic Fiber Pager ----
  const MASONRY_MUTATION_GQL_RE =
    /\/(?:i\/api\/)?graphql\/[^/]+\/(FavoriteTweet|UnfavoriteTweet|favoriteTweet|unfavoriteTweet|likeButtonControlUnfavoriteMutation|CreateRetweet|DeleteRetweet|createRetweet|deleteRetweet|retweetButtonUnretweetMutation|CreateBookmark|DeleteBookmark|createBookmark|deleteBookmark|BookmarkAdd|BookmarkDelete|DeleteTweet|deleteTweetMutation|CreateTweet)(?:[/?#]|$)/i;

  function parseGqlVariablesFromUrl(urlStr) {
    try {
      const u = new URL(urlStr, location.origin);
      const raw = u.searchParams.get('variables');
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function parseGqlRequestVariables(urlStr, sendBody) {
    const urlVars = parseGqlVariablesFromUrl(urlStr);
    if (urlVars && Object.keys(urlVars).length > 0) return urlVars;
    if (typeof sendBody === 'string' && sendBody.trim().startsWith('{')) {
      try {
        const bodyObj = JSON.parse(sendBody);
        if (bodyObj && bodyObj.variables && typeof bodyObj.variables === 'object') {
          return bodyObj.variables;
        }
      } catch (_) {}
    }
    return urlVars;
  }

  function isPromotedTimelineEntry(entryId, content, itemContent, rawTw) {
    const eid = String(entryId || '');
    if (/^(?:promoted|promotedTweet)[-_]/i.test(eid) || /promoted-tweet/i.test(eid)) return true;
    if (content && typeof content === 'object') {
      if (content.promotedMetadata || content.promoted_metadata) return true;
      if (String(content.displayType || '') === 'Promoted') return true;
      const inj = content.clientEventInfo?.details?.timelinesDetails?.injectionType;
      if (inj && /promoted/i.test(String(inj))) return true;
    }
    if (itemContent && typeof itemContent === 'object') {
      if (itemContent.promotedMetadata || itemContent.promoted_metadata) return true;
      if (String(itemContent.tweetDisplayType || '') === 'Promoted') return true;
    }
    if (rawTw && typeof rawTw === 'object' && rawTw.promotedMetadata) return true;
    return false;
  }

  function isConversationModule(entryId, displayType) {
    const eid = String(entryId || '');
    const dt = String(displayType || '');
    if (/VerticalConversation|Conversation/i.test(dt)) return true;
    if (/^(?:home|profile)-conversation-/i.test(eid)) return true;
    return false;
  }

  function isNonTweetTimelineModule(entryId) {
    return /^(?:who-to-follow|who-to-subscribe|trend|promoted|topics|super-follow|cursor-)/i.test(
      String(entryId || '')
    );
  }

  function extractSuggestionDetails(ce) {
    if (!ce || typeof ce !== 'object') return null;
    const det = ce.details;
    if (!det || typeof det !== 'object') return null;
    const td = det.timelinesDetails || det.timelines_details;
    if (!td || typeof td !== 'object') return null;
    const controllerData = String(td.controllerData || td.controller_data || '');
    const suggestionType = String(td.injectionType || td.injection_type || '');
    if (!controllerData && !suggestionType) return null;
    const out = {};
    if (controllerData) out.controller_data = controllerData;
    if (suggestionType) out.suggestion_type = suggestionType;
    return out;
  }

  function cloneToPageSafe(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    try {
      if (typeof cloneInto === 'function') {
        const targetWin = typeof unsafeWindow !== 'undefined' && unsafeWindow ? unsafeWindow : window;
        return cloneInto(obj, targetWin);
      }
    } catch (_) {}
    return obj;
  }

  const relayImpressionSinkCache = new WeakMap();

  function findRelayImpressionSink(section) {
    if (!section || !section.isConnected) return null;
    const cached = relayImpressionSinkCache.get(section);
    if (cached && typeof cached.dispatch === 'function' && typeof cached.onLinger === 'function') {
      return cached;
    }
    const row = section.querySelector('li[data-index]');
    if (!row) return null;
    try {
      let fiber = getReactFiber(row);
      for (let depth = 0; fiber && depth < 80; depth++, fiber = fiber.return) {
        const p = fiber.memoizedProps;
        if (
          p &&
          p.sink &&
          typeof p.sink.dispatch === 'function' &&
          typeof p.sink.onLinger === 'function'
        ) {
          relayImpressionSinkCache.set(section, p.sink);
          return p.sink;
        }
      }
    } catch (_) {}
    return null;
  }

  function buildRelayImpressionItem(entry, tweet, position, metaOverride = null) {
    const tid = String((metaOverride && metaOverride.tweetId) || (tweet && tweet.id) || (entry && entry.tweetId) || '');
    if (!tid) return null;
    const item = {
      id: tid,
      item_type: 0,
      position: typeof position === 'number' && position >= 0 ? position : 0,
    };
    const authorId = String((tweet && tweet.authorId) || '');
    if (authorId) item.author_id = authorId;
    const sortIdx = String((metaOverride && metaOverride.sortIndex) || (entry && entry.sortIndex) || '');
    if (sortIdx) item.sort_index = sortIdx;
    const rtId = metaOverride
      ? String(metaOverride.retweetingTweetId || '')
      : String((entry && entry.retweetingTweetId) || '');
    if (rtId && rtId !== tid) item.retweeting_tweet_id = rtId;
    const sd = metaOverride
      ? (metaOverride.suggestionDetails || null)
      : ((entry && entry.suggestionDetails) || null);
    if (sd && (sd.controller_data || sd.suggestion_type)) {
      item.suggestion_details = {
        ...(sd.controller_data ? { controller_data: sd.controller_data } : {}),
        ...(sd.suggestion_type ? { suggestion_type: sd.suggestion_type } : {}),
      };
    }
    return item;
  }

  function buildThreadAggregateNorm(norms, moduleEntryId, sortIndex, keyPrefix) {
    if (!Array.isArray(norms) || norms.length === 0) return null;
    if (norms.length === 1) {
      const single = norms[0];
      if (sortIndex) single.entry.sortIndex = String(sortIndex);
      return single;
    }
    const focal = norms[norms.length - 1];
    const threadTweetIds = [];
    const threadEntryMeta = [];
    const extraTweets = [];
    const extraViewers = [];
    let mediaTweetId = '';
    for (let i = 0; i < norms.length; i++) {
      const n = norms[i];
      if (!n || !n.tweet) continue;
      threadTweetIds.push(n.tweet.id);
      threadEntryMeta.push({
        tweetId: String(n.tweet.id),
        nativeEntryId: String(n.entry?.nativeEntryId || `tweet-${n.tweet.id}`),
        retweetingTweetId: String(n.entry?.retweetingTweetId || ''),
        suggestionDetails: n.entry?.suggestionDetails || null,
        sortIndex: String(n.entry?.sortIndex || sortIndex || ''),
      });
      extraTweets.push(n.tweet);
      if (n.viewer) extraViewers.push(n.viewer);
      if (!mediaTweetId && Array.isArray(n.tweet.media) && n.tweet.media.length > 0) {
        mediaTweetId = n.tweet.id;
      }
    }
    const modKey = `${keyPrefix}:thread:${moduleEntryId || focal.tweet.id}`;
    return {
      entry: {
        ...focal.entry,
        key: modKey,
        sortIndex: String(sortIndex || focal.entry.sortIndex || focal.tweet.id),
        kind: 'thread',
        tweetId: focal.tweet.id,
        mediaTweetId: mediaTweetId || focal.tweet.id,
        moduleId: String(moduleEntryId || ''),
        threadTweetIds,
        threadEntryMeta,
        repostedBy: '',
      },
      tweet: focal.tweet,
      viewer: focal.viewer,
      extraTweets,
      extraViewers,
    };
  }

  function normalizeFeedbackAction(rawVal, fbMeta = '') {
    if (!rawVal || typeof rawVal !== 'object') return null;
    const feedbackUrl = String(rawVal.feedbackUrl || rawVal.feedback_url || '').trim();
    const encodedFeedbackRequest = String(
      rawVal.encodedFeedbackRequest || rawVal.encoded_feedback_request || ''
    ).trim();
    if (!feedbackUrl && !encodedFeedbackRequest) return null;
    return {
      feedbackType: String(rawVal.feedbackType || rawVal.feedback_type || ''),
      feedbackUrl,
      encodedFeedbackRequest,
      feedbackMetadata: String(fbMeta || rawVal.feedbackMetadata || rawVal.feedback_metadata || ''),
      prompt: String(rawVal.prompt || ''),
      confirmation: String(rawVal.confirmation || ''),
      hasUndoAction: Boolean(rawVal.hasUndoAction ?? rawVal.has_undo_action),
    };
  }

  function buildFeedbackActionMap(rawActions, { clonePage = false } = {}) {
    const map = new Map();
    if (!rawActions || typeof rawActions !== 'object') return map;
    if (Array.isArray(rawActions) || (clonePage && isPageArray(rawActions))) {
      for (let i = 0; i < rawActions.length; i++) {
        const pair = rawActions[i];
        const k = pair && pair.key !== undefined && pair.key !== null ? String(pair.key) : '';
        const rawV = pair && pair.value && typeof pair.value === 'object' ? pair.value : null;
        if (!k || !rawV) continue;
        const v = clonePage ? clonePageDataToSandbox(rawV) : rawV;
        const norm = normalizeFeedbackAction(v);
        if (norm) map.set(k, norm);
      }
    } else {
      const keys = clonePage ? getPageObjectKeys(rawActions) : Object.keys(rawActions);
      for (let i = 0; i < keys.length; i++) {
        const k = String(keys[i]);
        const rawV = rawActions[k];
        if (!rawV || typeof rawV !== 'object') continue;
        const v = clonePage ? clonePageDataToSandbox(rawV) : rawV;
        const norm = normalizeFeedbackAction(v);
        if (norm) map.set(k, norm);
      }
    }
    return map;
  }

  function pickDismissFeedbackActionFromMap(fbInfo, actionMap, { allowPageArray = false } = {}) {
    if (!fbInfo || typeof fbInfo !== 'object' || !actionMap || actionMap.size === 0) return null;
    const keys = fbInfo.feedbackKeys || fbInfo.feedback_keys;
    const validKeys = Array.isArray(keys) || (allowPageArray && isPageArray(keys));
    if (!validKeys || keys.length === 0) return null;
    const fbMeta = String(fbInfo.feedbackMetadata || fbInfo.feedback_metadata || '');
    let dismissAct = null;
    let fallbackAct = null;
    for (let i = 0; i < keys.length; i++) {
      const act = actionMap.get(String(keys[i]));
      if (!act || (!act.feedbackUrl && !act.encodedFeedbackRequest)) continue;
      const ft = act.feedbackType;
      const withMeta = fbMeta ? { ...act, feedbackMetadata: fbMeta } : { ...act };
      if (ft === 'DontLike') return withMeta;
      if (!dismissAct && ft === 'Dismiss') dismissAct = withMeta;
      else if (!fallbackAct && (ft === 'NotRelevant' || ft === 'SeeFewer')) fallbackAct = withMeta;
    }
    return dismissAct || fallbackAct;
  }

  function buildRelayFeedbackActions(source, record) {
    const feedbackActions = [];
    if (!source || !record) return feedbackActions;
    try {
      const roRec = record.response_objects?.__ref ? source.get(record.response_objects.__ref) : record.response_objects;
      const fbRefs = roRec?.feedback_actions?.__refs;
      if (Array.isArray(fbRefs)) {
        for (let i = 0; i < fbRefs.length; i++) {
          const itemRec = source.get(fbRefs[i]);
          if (!itemRec || !itemRec.key) continue;
          const valRec = itemRec.value?.__ref ? source.get(itemRec.value.__ref) : itemRec.value;
          if (!valRec || typeof valRec !== 'object') continue;
          feedbackActions.push({
            key: String(itemRec.key),
            value: {
              feedbackType: String(valRec.feedback_type || ''),
              feedbackUrl: String(valRec.feedback_url || ''),
              encodedFeedbackRequest: String(valRec.encoded_feedback_request || ''),
              prompt: String(valRec.prompt || ''),
              confirmation: String(valRec.confirmation || ''),
              hasUndoAction: Boolean(valRec.has_undo_action),
            },
          });
        }
      }
    } catch (_) {}
    return feedbackActions;
  }

  function parseClassicReduxTimeline(timelineId, keyPrefix) {
    if (!timelineId) return null;
    const reduxStore = findClassicReduxStore();
    if (!reduxStore) return null;
    let st = null;
    try {
      st = reduxStore.getState();
    } catch (_) {
      return null;
    }
    const urt = st && st.urt && st.urt[timelineId];
    if (!urt || !isPageArray(urt.entries)) return null;
    const twMap = (st.entities && st.entities.tweets && st.entities.tweets.entities) || {};
    const userMap = (st.entities && st.entities.users && st.entities.users.entities) || {};
    const reduxFbMap = buildFeedbackActionMap(
      urt.feedbackActions || urt.responseObjects?.feedbackActions || null,
      { clonePage: true }
    );
    const pickReduxFeedback = (fbInfo) =>
      pickDismissFeedbackActionFromMap(fbInfo, reduxFbMap, { allowPageArray: true });

    const buildGqlLikeFromRedux = (tid, depth = 0) => {
      const rawTwObj = tid ? twMap[String(tid)] : null;
      if (!rawTwObj || typeof rawTwObj !== 'object') return null;
      const tw = clonePageDataToSandbox(rawTwObj);
      if (!tw || typeof tw !== 'object') return null;
      const rawUObj = (tw.user && userMap[String(tw.user)]) || null;
      const u = (rawUObj && clonePageDataToSandbox(rawUObj)) || {};
      const legacy = { ...tw, id_str: String(tw.id_str || tid) };
      if (depth === 0 && tw.retweeted_status && twMap[String(tw.retweeted_status)]) {
        const inner = buildGqlLikeFromRedux(tw.retweeted_status, 1);
        if (inner) legacy.retweeted_status_result = { result: inner };
      }
      const wrapped = {
        rest_id: String(tw.id_str || tid),
        legacy,
        core: {
          user_results: {
            result: {
              rest_id: String(u.id_str || tw.user || ''),
              is_blue_verified: Boolean(u.is_blue_verified),
              legacy: u,
            },
          },
        },
        views: tw.views || tw.ext_views || undefined,
        card: tw.card || undefined,
        note_tweet: tw.note_tweet || undefined,
        is_translatable: typeof tw.is_translatable === 'boolean' ? tw.is_translatable : undefined,
        grok_translated_post: tw.grok_translated_post || undefined,
        grok_translated_post_with_availability: tw.grok_translated_post_with_availability || undefined,
        birdwatch_pivot: tw.birdwatch_pivot || tw.birdwatchPivot || undefined,
        tweet_interstitial: tw.tweet_interstitial || undefined,
        soft_intervention_pivot: tw.soft_intervention_pivot || undefined,
        limited_actions: tw.limited_actions || undefined,
        media_visibility_results: tw.media_visibility_results || undefined,
        mediaVisibilityResults: tw.mediaVisibilityResults || undefined,
      };
      if (depth === 0 && tw.quoted_status && twMap[String(tw.quoted_status)]) {
        const qInner = buildGqlLikeFromRedux(tw.quoted_status, 1);
        if (qInner) wrapped.quoted_status_result = { result: qInner };
      }
      return wrapped;
    };

    const items = [];
    const seen = new Set();
    let bottomCursor = '';
    let topCursor = '';
    let hasTopCursorOnly = false;

    const buildNormFromTid = (tid, entryId, sortIndex, pinned = false, suggestionDetails = null) => {
      if (!tid) return null;
      if (isPromotedTimelineEntry(entryId, null, null, null)) return null;
      const rawTw = buildGqlLikeFromRedux(tid, 0);
      if (!rawTw) return null;
      const model = parseSingleTweetModel(rawTw, 0);
      if (!model || !model.tweetId || seen.has(model.tweetId)) return null;
      seen.add(model.tweetId);
      const rawRedux = twMap[String(model.tweetId)] || twMap[String(tid)];
      model.favorited =
        rawRedux && typeof rawRedux.favorited === 'boolean' ? rawRedux.favorited : null;
      const norm = normalizeLegacyTweetToMasonry(model, keyPrefix);
      if (!norm) return null;
      if (sortIndex) norm.entry.sortIndex = String(sortIndex);
      if (pinned) norm.entry.pinned = true;
      norm.entry.nativeEntryId = String(entryId || `tweet-${tid}`);
      if (String(tid) !== String(model.tweetId)) norm.entry.retweetingTweetId = String(tid);
      if (suggestionDetails) norm.entry.suggestionDetails = suggestionDetails;
      return norm;
    };

    const inspectReduxEntry = (entry, { pinned = false } = {}) => {
      if (!entry || typeof entry !== 'object') return;
      const eid = String(entry.entryId || '');
      const c = entry.content;
      if (!c || typeof c !== 'object') return;
      if (isPromotedTimelineEntry(eid, c, null, null)) return;
      const eType = String(entry.type || '');
      const sortIdx = String(entry.sortIndex || '');
      if (eType === 'timelineCursor') {
        const curType = String(c.cursorType || '');
        if (curType === 'Bottom' || /^cursor-bottom-/i.test(eid)) {
          bottomCursor = String(c.value || '');
        } else if (curType === 'Top' || /^cursor-top-/i.test(eid)) {
          topCursor = String(c.value || '');
          hasTopCursorOnly = true;
        }
        return;
      }
      if (eType === 'tweet') {
        const ceRaw = c.clientEventInfo ? clonePageDataToSandbox(c.clientEventInfo) : null;
        const norm = buildNormFromTid(c.id || c.tweetId, eid, sortIdx, pinned, extractSuggestionDetails(ceRaw));
        if (norm) {
          const fbAct = pickReduxFeedback(entry.feedbackInfo || c.feedbackInfo);
          if (fbAct && norm.tweet) norm.tweet.feedbackAction = fbAct;
          items.push(norm);
        }
        return;
      }
      if (eType === 'timelineModule' && isPageArray(c.items)) {
        if (isNonTweetTimelineModule(eid)) return;
        const isConv = isConversationModule(eid, c.displayType);
        const modCeRaw = c.clientEventInfo ? clonePageDataToSandbox(c.clientEventInfo) : null;
        const modSd = extractSuggestionDetails(modCeRaw);
        const modNorms = [];
        for (let j = 0; j < c.items.length; j++) {
          const it = c.items[j];
          if (!it || typeof it !== 'object') continue;
          const itEid = String(it.entryId || eid);
          const ic = it.content || (it.item && it.item.content);
          const itType = String(it.type || (it.item && it.item.type) || '');
          if (!ic || isPromotedTimelineEntry(itEid, ic, null, null)) continue;
          if (itType === 'tweet') {
            const itCeRaw = (it.clientEventInfo || it.item?.clientEventInfo)
              ? clonePageDataToSandbox(it.clientEventInfo || it.item?.clientEventInfo)
              : null;
            const norm = buildNormFromTid(ic.id || ic.tweetId, itEid, sortIdx, false, extractSuggestionDetails(itCeRaw) || modSd);
            if (norm) {
              const itFb = pickReduxFeedback(it.feedbackInfo || it.item?.feedbackInfo || ic.feedbackInfo);
              if (itFb && norm.tweet) norm.tweet.feedbackAction = itFb;
              modNorms.push(norm);
            }
          }
        }
        if (modNorms.length === 0) return;
        if (isConv && modNorms.length >= 2) {
          const agg = buildThreadAggregateNorm(modNorms, eid, sortIdx, keyPrefix);
          if (agg) {
            if (pinned) agg.entry.pinned = true;
            items.push(agg);
          }
        } else {
          for (let j = 0; j < modNorms.length; j++) {
            if (pinned && j === 0) modNorms[j].entry.pinned = true;
            items.push(modNorms[j]);
          }
        }
      }
    };

    if (urt.pinnedEntry) inspectReduxEntry(urt.pinnedEntry, { pinned: true });
    for (let i = 0; i < urt.entries.length; i++) inspectReduxEntry(urt.entries[i]);

    const rawTerminated = Boolean(urt.terminatedStatus && urt.terminatedStatus.atBottom);
    const hasValidBottom = Boolean(bottomCursor && !bottomCursor.startsWith('0|') && !bottomCursor.startsWith('-1|'));
    const atBottom = rawTerminated && !hasValidBottom;
    return {
      items,
      bottomCursor: hasValidBottom ? bottomCursor : '',
      topCursor,
      hasTopCursorOnly,
      hasShowAlert: false,
      atBottom,
      terminatedHint: rawTerminated,
    };
  }

  // Read only the Relay timeline owned by the mounted row, never a global "latest" query.
  function readRelayEntries(source, refs) {
    const seen = new Set();
    const skipRelayFieldRe =
      /^(?:client_event_info|reply_to_results|reply_to_user_results|community_results|grok_(?!translated_(?:post|community_note)_with_availability$).*|profile_user_.*_timeline|profilemodules|business_account|work_experience|sports_profile|pinned_items|highlights_info|unmention_data|quick_promote_eligibility|previous_counts|edit_control|super_follows_conversation_user_results|live_event_post_context|sports_post_context)$/;
    const expand = (value, depth) => {
      if (!value || typeof value !== 'object') return value;
      if (depth > 28) return null;
      if (value.__refs) return Array.from(value.__refs, id => expand({ __ref: id }, depth));
      if (value.__ref) {
        if (seen.has(value.__ref)) return null;
        seen.add(value.__ref);
        const result = expand(source.get(value.__ref), depth);
        seen.delete(value.__ref);
        return result;
      }
      if (Array.isArray(value)) return Array.from(value, v => expand(v, depth + 1));
      const targetLang =
        typeof resolveXTranslationTargetLang === 'function' ? resolveXTranslationTargetLang() : '';
      const scoreGrokTransCandidate = (obj, fieldStr) => {
        if (!obj || typeof obj !== 'object' || obj.is_available === false) return 0;
        const tr = obj.data && typeof obj.data.translation === 'string' ? obj.data.translation.trim() : '';
        if (!tr) return 0;
        if (!targetLang) return 2;
        const argMatch = String(fieldStr || '').match(
          /\b(?:lang|language|target_language|destination_language)\s*:\s*"([^"]+)"/i
        );
        const langHint =
          (argMatch && argMatch[1]) ||
          obj.data?.destination_language ||
          obj.data?.target_language ||
          obj.data?.language ||
          '';
        if (!langHint) return 2;
        if (typeof isTranslationTargetLangMatch === 'function') {
          if (isTranslationTargetLangMatch(langHint, targetLang)) return 4;
          const normHint = typeof normalizeTranslationTargetTag === 'function' ? normalizeTranslationTargetTag(langHint) : '';
          const normTarget = typeof normalizeTranslationTargetTag === 'function' ? normalizeTranslationTargetTag(targetLang) : '';
          if (normHint && normTarget && (normHint === normTarget.split('-')[0] || normTarget === normHint.split('-')[0])) {
            return 3;
          }
          return 1;
        }
        return String(langHint).toLowerCase().split(/[-_]/)[0] === String(targetLang).toLowerCase().split(/[-_]/)[0]
          ? 4
          : 1;
      };
      const grokScores = Object.create(null);
      const result = Object.create(null);
      for (const field of getPageObjectKeys(value)) {
        if (field === '__id' || field.startsWith('$') || field.startsWith('__is')) continue;
        const key = field.split('(')[0];
        if (skipRelayFieldRe.test(key)) continue;
        const expanded = expand(value[field], depth + 1);
        if (
          key === 'grok_translated_post_with_availability' ||
          key === 'grok_translated_community_note_with_availability'
        ) {
          const nextScore = scoreGrokTransCandidate(expanded, field);
          const prevScore = key in grokScores ? grokScores[key] : -1;
          if (prevScore >= 0 && nextScore <= prevScore) {
            continue;
          }
          grokScores[key] = nextScore;
        }
        result[key] = expanded;
      }
      return result;
    };
    const readLightweightClientEventInfo = (recObj) => {
      try {
        const ceRef = recObj && recObj.client_event_info && recObj.client_event_info.__ref;
        const ce = ceRef ? source.get(ceRef) : recObj && recObj.client_event_info;
        const detRef = ce && ce.details && ce.details.__ref;
        const det = detRef ? source.get(detRef) : ce && ce.details;
        const tdRef = det && det.timelines_details && det.timelines_details.__ref;
        const td = tdRef ? source.get(tdRef) : det && det.timelines_details;
        if (!td || typeof td !== 'object') return null;
        const cd = String(td.controller_data || '');
        const it = String(td.injection_type || '');
        if (!cd && !it) return null;
        return { details: { timelines_details: { controller_data: cd, injection_type: it } } };
      } catch (_) {
        return null;
      }
    };
    return Array.from(refs, (id) => {
      const expanded = expand({ __ref: id }, 0);
      if (expanded && expanded.content && typeof expanded.content === 'object') {
        const rawEntry = source.get(id);
        const rawContent = rawEntry?.content?.__ref ? source.get(rawEntry.content.__ref) : rawEntry?.content;
        const lightCe = readLightweightClientEventInfo(rawContent);
        if (lightCe) expanded.content.client_event_info = lightCe;
      }
      return expanded;
    }).filter(Boolean);
  }

  // Incrementally measure Relay timeline outer entries + in-place module item counts
  // so 6,000+ item feeds do not re-scan every historical ref on each pagination poll,
  // and single-module media feeds growing in place are never prematurely marked reachedEnd.
  function measureRelayTimelineState(source, refs, prev = null) {
    if (!source || !refs) {
      return { refsLen: 0, lastRef: '', prevRefsSnapshot: [], contentCount: 0, moduleRefs: [], moduleItemsCount: 0 };
    }
    const len = refs.length;
    let prefixIntact = false;
    if (prev && len >= prev.refsLen) {
      if (prev.refsLen === 0) {
        prefixIntact = true;
      } else if (refs[prev.refsLen - 1] === prev.lastRef) {
        const snap = Array.isArray(prev.prevRefsSnapshot) ? prev.prevRefsSnapshot : null;
        if (snap && snap.length === prev.refsLen) {
          prefixIntact = true;
          for (let i = 0; i < prev.refsLen; i++) {
            if (refs[i] !== snap[i]) {
              prefixIntact = false;
              break;
            }
          }
        }
      }
    }
    const canIncremental = prefixIntact;
    let contentCount = canIncremental ? prev.contentCount : 0;
    const moduleRefs = canIncremental ? prev.moduleRefs.slice() : [];
    const startIdx = canIncremental ? prev.refsLen : 0;
    for (let i = startIdx; i < len; i++) {
      const refId = refs[i];
      const entry = source.get(refId);
      const content = entry?.content?.__ref ? source.get(entry.content.__ref) : null;
      const tn = content?.__typename || '';
      if (tn === 'TimelineTimelineCursor') continue;
      contentCount++;
      if (tn === 'TimelineTimelineModule') moduleRefs.push(refId);
    }
    let moduleItemsCount = 0;
    for (let i = 0; i < moduleRefs.length; i++) {
      const entry = source.get(moduleRefs[i]);
      const content = entry?.content?.__ref ? source.get(entry.content.__ref) : null;
      const modItems = content?.items?.__refs;
      if (Array.isArray(modItems)) moduleItemsCount += modItems.length;
    }
    return {
      refsLen: len,
      lastRef: len > 0 ? refs[len - 1] : '',
      prevRefsSnapshot: Array.from(refs),
      contentCount,
      moduleRefs,
      moduleItemsCount,
    };
  }

  function countRelayContentEntries(source, refs) {
    return measureRelayTimelineState(source, refs).contentCount;
  }

  function relayTimelinePage(adapter, prefix, previousRefs) {
    const { source, record } = adapter;
    const refs = Array.from(record.entries.__refs);
    // Media pages extend a single module in place instead of adding new entry refs.
    const fresh = previousRefs ? refs.filter(id => !previousRefs.has(id) ||
      source.get(source.get(id)?.content?.__ref)?.__typename === 'TimelineTimelineModule') : refs;
    const pinned = new Set(record.pinned_entry_ids || []);
    const entries = readRelayEntries(source, fresh).filter((e) => e && e.is_dismissed !== true);
    const feedbackActions = buildRelayFeedbackActions(source, record);
    const instructions = entries.filter(e => pinned.has(e.entry_id))
      .map(entry => ({ type: 'TimelinePinEntry', entry }));
    instructions.push({ entries });
    const parsed = parseMasonryTimelinePayload(
      {
        data: {
          home: {
            home_timeline_urt: {
              instructions,
              responseObjects: feedbackActions.length > 0 ? { feedbackActions } : undefined,
            },
          },
        },
      },
      prefix
    );
    if (!parsed) return null;
    const bottomCursor = record.bottom_cursor || '';
    const hasValidBottom = Boolean(bottomCursor && !bottomCursor.startsWith('0|') && !bottomCursor.startsWith('-1|'));
    parsed.terminatedHint = record.is_terminated_at_bottom === true;
    // X's top-refresh responses on timelines like UserRepostsTimeline can send TimelineTerminateTimeline(Bottom)
    // and poison is_terminated_at_bottom even while bottom_cursor still points to hundreds of older posts.
    parsed.atBottom = parsed.terminatedHint && !hasValidBottom;
    parsed.bottomCursor = bottomCursor;
    parsed.topCursor = record.top_cursor || '';
    parsed.refs = new Set(refs);
    return parsed;
  }

  function findMasonryTimelineSection(primary, routeKind) {
    if (!primary) return null;
    // Find page-level header tablist (outside any <section>, and for /home strictly containing [role="tab"]
    // so the tweet composer toolbar [role="tablist"] is never mistaken for the For You / Following tablist)
    const tablists = Array.from(primary.querySelectorAll('[role="tablist"]'));
    const headerTablist =
      tablists.find((el) => {
        if (el.closest('section')) return false;
        if (routeKind === 'home') return Boolean(el.querySelector('[role="tab"]'));
        return true;
      }) || null;

    // On /i/history (Bookmarks), clicking "Search bookmarks" removes the tablist and shows a search input
    // without changing the URL; yield cleanly so native bookmark search stays unobstructed.
    if (routeKind === 'bookmarks' && !headerTablist) {
      const hasBmSearchInput = Boolean(
        primary.querySelector('input[type="text"], input[role="textbox"], input[type="search"]')
      );
      if (hasBmSearchInput) return { nativeSec: null, tablist: null, bookmarkSearchActive: true };
    }

    const row = primary.querySelector('section li[data-index]');
    if (row) return { nativeSec: row.closest('section'), tablist: headerTablist };
    if (routeKind === 'lists' || (!headerTablist && (routeKind === 'bookmarks' || routeKind === 'communities'))) {
      const sections = Array.from(primary.querySelectorAll('section'));
      for (const sec of sections) {
        if (
          sec.id === 'xenh-masonry-host' ||
          sec.id === 'xenh-profile-likes-feed' ||
          sec.closest('#xenh-masonry-host, #xenh-profile-likes-feed')
        ) {
          continue;
        }
        return { nativeSec: sec, tablist: null, bookmarkSearchActive: false };
      }
      return { nativeSec: null, tablist: null, bookmarkSearchActive: false };
    }

    const nativeSec = findProfileTimelineSection(primary, headerTablist);
    if (
      nativeSec &&
      (nativeSec.id === 'xenh-masonry-host' ||
        nativeSec.id === 'xenh-profile-likes-feed' ||
        (typeof nativeSec.closest === 'function' && nativeSec.closest('#xenh-masonry-host, #xenh-profile-likes-feed')) ||
        (typeof nativeSec.querySelector === 'function' && nativeSec.querySelector('#xenh-masonry-host, #xenh-profile-likes-feed')))
    ) {
      return { nativeSec: null, tablist: headerTablist, bookmarkSearchActive: false };
    }
    return { nativeSec, tablist: headerTablist, bookmarkSearchActive: false };
  }

  function findUrtTimelineObject(root) {
    if (!root || typeof root !== 'object') return null;
    const queue = [{ obj: root, depth: 0 }];
    const visited = new Set();
    let emptyFallback = null;
    while (queue.length > 0) {
      const { obj, depth } = queue.shift();
      if (!obj || typeof obj !== 'object' || visited.has(obj) || depth > 7) continue;
      visited.add(obj);
      if (Array.isArray(obj.instructions)) {
        if (obj.instructions.length > 0) return obj;
        if (!emptyFallback) emptyFallback = obj;
      }
      const keys = Object.keys(obj);
      for (let i = 0; i < keys.length; i++) {
        const val = obj[keys[i]];
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          queue.push({ obj: val, depth: depth + 1 });
        }
      }
    }
    return emptyFallback;
  }

  function parseMasonryTimelinePayload(rawData, keyPrefix = 'media') {
    const json =
      typeof rawData === 'string'
        ? (() => {
            try {
              return JSON.parse(rawData);
            } catch (_) {
              return null;
            }
          })()
        : clonePageDataToSandbox(rawData);
    if (!json || typeof json !== 'object') return null;

    const timeline =
      extractTimelineFromGraphqlData(json) ||
      json?.data?.home?.home_timeline_urt ||
      json?.data?.bookmark_timeline_v2?.timeline ||
      json?.data?.bookmark_collection_timeline?.timeline ||
      json?.data?.list?.tweets_timeline?.timeline ||
      json?.data?.search_by_raw_query?.search_timeline?.timeline ||
      findUrtTimelineObject(json?.data) ||
      null;
    if (!timeline || !Array.isArray(timeline.instructions)) return null;

    const rawFbActions =
      timeline.responseObjects?.feedbackActions ||
      timeline.response_objects?.feedback_actions ||
      [];
    const feedbackActionByKey = buildFeedbackActionMap(rawFbActions);
    const pickDismissFeedbackAction = (fbInfo) =>
      pickDismissFeedbackActionFromMap(fbInfo, feedbackActionByKey);

    const pinnedItems = [];
    const items = [];
    const seen = new Set();
    let bottomCursor = '';
    let topCursor = '';
    let hasTopCursorOnly = false;
    let hasShowAlert = false;
    let hasClearCache = false;
    let sawTerminateBottom = false;
    const removedEntryIds = [];
    const alertAvatars = [];

    const buildNormFromRawTweet = (rawTw, entryId, sortIndex, pinned = false, suggestionDetails = null) => {
      if (!rawTw || typeof rawTw !== 'object') return null;
      if (isPromotedTimelineEntry(entryId, null, null, rawTw)) return null;
      const model = parseSingleTweetModel(rawTw, 0);
      if (!model || !model.tweetId || seen.has(model.tweetId)) return null;
      seen.add(model.tweetId);
      // Do not inherit Likes' default favorited=true assumption on generic timelines:
      // re-read explicit boolean from raw tweet perspective/legacy so unknown stays null.
      const unwrapped = unwrapTweetResultObj(rawTw);
      const original = unwrapTweetResultObj(unwrapped?.legacy?.retweeted_status_results?.result ||
        unwrapped?.legacy?.retweeted_status_result?.result || unwrapped?.retweeted_status_result?.result) || unwrapped;
      const rawFav = original?.perspective?.favorited ?? original?.legacy?.favorited;
      model.favorited = typeof rawFav === 'boolean' ? rawFav : null;
      const norm = normalizeLegacyTweetToMasonry(model, keyPrefix);
      if (!norm) return null;
      if (sortIndex) norm.entry.sortIndex = String(sortIndex);
      if (pinned) norm.entry.pinned = true;
      const outerTid = String(unwrapped?.rest_id || unwrapped?.legacy?.id_str || '');
      norm.entry.nativeEntryId = String(entryId || (outerTid ? `tweet-${outerTid}` : `tweet-${model.tweetId}`));
      if (outerTid && outerTid !== String(model.tweetId)) norm.entry.retweetingTweetId = outerTid;
      if (suggestionDetails) norm.entry.suggestionDetails = suggestionDetails;
      return norm;
    };

    const inspectEntry = (entry, { pinned = false } = {}) => {
      if (!entry || typeof entry !== 'object') return;
      const eid = String(entry.entryId || entry.entry_id || '');
      const c = entry.content;
      if (!c || typeof c !== 'object') return;
      if (isPromotedTimelineEntry(eid, c, null, null)) return;
      const sortIdx = String(entry.sortIndex || entry.sort_index || '');
      const cType = String(c.entryType || c.__typename || '');
      const curType = String(c.cursorType || c.cursor_type || '');
      if (cType === 'TimelineTimelineCursor' || curType === 'Bottom' || curType === 'Top') {
        if (curType === 'Bottom' || /^cursor-bottom-/i.test(eid)) {
          bottomCursor = String(c.value || '');
        } else if (curType === 'Top' || /^cursor-top-/i.test(eid)) {
          topCursor = String(c.value || '');
          hasTopCursorOnly = true;
        }
        return;
      }
      const targetArr = pinned ? pinnedItems : items;
      const contentSd = extractSuggestionDetails(c.clientEventInfo || c.client_event_info);
      if (cType === 'TimelineTimelineModule' && Array.isArray(c.items)) {
        if (isNonTweetTimelineModule(eid)) return;
        const isConv = isConversationModule(eid, c.displayType || c.display_type);
        const modNorms = [];
        for (let j = 0; j < c.items.length; j++) {
          const modIt = c.items[j];
          if (modIt && modIt.is_dismissed === true) continue;
          const modEid = String(modIt?.entryId || modIt?.entry_id || eid);
          const ic = modIt?.item?.itemContent || modIt?.item?.content;
          if (!ic || isPromotedTimelineEntry(modEid, modIt && modIt.item, ic, null)) continue;
          const rawTw = ic.tweet_results && ic.tweet_results.result;
          const itSd =
            extractSuggestionDetails(
              modIt?.item?.clientEventInfo ||
                modIt?.item?.client_event_info ||
                modIt?.clientEventInfo ||
                modIt?.client_event_info
            ) || contentSd;
          const norm = buildNormFromRawTweet(rawTw, modEid, sortIdx, false, itSd);
          if (norm) {
            const itFb = pickDismissFeedbackAction(
              modIt?.item?.feedbackInfo ||
                modIt?.item?.feedback_info ||
                modIt?.feedbackInfo ||
                modIt?.feedback_info ||
                ic.feedbackInfo ||
                ic.feedback_info
            );
            if (itFb && norm.tweet) norm.tweet.feedbackAction = itFb;
            modNorms.push(norm);
          }
        }
        if (modNorms.length === 0) return;
        if (isConv && modNorms.length >= 2) {
          const agg = buildThreadAggregateNorm(modNorms, eid, sortIdx, keyPrefix);
          if (agg) {
            if (pinned) agg.entry.pinned = true;
            targetArr.push(agg);
          }
        } else {
          for (let j = 0; j < modNorms.length; j++) {
            if (pinned && j === 0) modNorms[j].entry.pinned = true;
            targetArr.push(modNorms[j]);
          }
        }
        return;
      }
      const ic = c.itemContent || c.content;
      if (!ic || isPromotedTimelineEntry(eid, c, ic, null)) return;
      const norm = buildNormFromRawTweet(ic.tweet_results && ic.tweet_results.result, eid, sortIdx, pinned, contentSd);
      if (norm) {
        const fbAct = pickDismissFeedbackAction(c.feedbackInfo || c.feedback_info);
        if (fbAct && norm.tweet) norm.tweet.feedbackAction = fbAct;
        targetArr.push(norm);
      }
    };

    for (let i = 0; i < timeline.instructions.length; i++) {
      const instr = timeline.instructions[i];
      if (!instr || typeof instr !== 'object') continue;
      const iType = String(instr.type || instr.__typename || '');
      if (iType === 'TimelineClearCache') {
        hasClearCache = true;
        continue;
      }
      if (iType === 'TimelineRemoveEntries') {
        const remIds = instr.entryIds || instr.entry_ids;
        if (Array.isArray(remIds)) {
          for (let ri = 0; ri < remIds.length; ri++) {
            const rid = String(remIds[ri] || '').trim();
            if (rid) removedEntryIds.push(rid);
          }
        }
        continue;
      }
      if (iType === 'TimelineTerminateTimeline') {
        const dir = String(instr.direction || '').toLowerCase();
        if (dir === 'bottom' || dir === 'topandbottom') sawTerminateBottom = true;
        continue;
      }
      if (iType === 'TimelineShowAlert') {
        if (String(instr.alertType || '').toLowerCase() === 'newtweets' || instr.richText) {
          hasShowAlert = true;
          const uResList = instr.usersResults || instr.users_results;
          if (Array.isArray(uResList)) {
            for (let u = 0; u < uResList.length && alertAvatars.length < 3; u++) {
              const uObj = unwrapUserResultObj(uResList[u]?.result || uResList[u]);
              const av = String(uObj?.avatar?.image_url || uObj?.legacy?.profile_image_url_https || '');
              if (av && !alertAvatars.includes(av)) alertAvatars.push(av);
            }
          }
        }
        continue;
      }
      if (iType === 'TimelinePinEntry' && instr.entry) {
        inspectEntry(instr.entry, { pinned: true });
      } else if (iType === 'TimelineReplaceEntry' && instr.entry) {
        inspectEntry(instr.entry);
      } else if (Array.isArray(instr.entries)) {
        for (let j = 0; j < instr.entries.length; j++) inspectEntry(instr.entries[j]);
      }
      const modItems = instr.moduleItems || instr.module_items;
      if (Array.isArray(modItems)) {
        const modEntryId = String(instr.moduleEntryId || instr.module_entry_id || '');
        if (isNonTweetTimelineModule(modEntryId)) continue;
        const isConv = isConversationModule(modEntryId, '');
        const modNorms = [];
        for (let j = 0; j < modItems.length; j++) {
          const modIt = modItems[j];
          if (modIt && modIt.is_dismissed === true) continue;
          const modEid = String(modIt?.entryId || modIt?.entry_id || modEntryId);
          const ic = modIt?.item?.itemContent || modIt?.item?.content;
          if (!ic || isPromotedTimelineEntry(modEid, modIt && modIt.item, ic, null)) continue;
          const norm = buildNormFromRawTweet(ic.tweet_results && ic.tweet_results.result, modEid, '', false);
          if (norm) {
            const itFb = pickDismissFeedbackAction(
              modIt?.item?.feedbackInfo ||
                modIt?.item?.feedback_info ||
                modIt?.feedbackInfo ||
                modIt?.feedback_info ||
                ic.feedbackInfo ||
                ic.feedback_info
            );
            if (itFb && norm.tweet) norm.tweet.feedbackAction = itFb;
            modNorms.push(norm);
          }
        }
        if (isConv && modNorms.length >= 2) {
          const agg = buildThreadAggregateNorm(modNorms, modEntryId, '', keyPrefix);
          if (agg) items.push(agg);
        } else {
          for (let j = 0; j < modNorms.length; j++) items.push(modNorms[j]);
        }
      }
    }

    const combinedItems = pinnedItems.length > 0 ? [...pinnedItems, ...items] : items;
    const hasValidBottom = Boolean(bottomCursor && !bottomCursor.startsWith('0|') && !bottomCursor.startsWith('-1|'));
    return {
      items: combinedItems,
      bottomCursor,
      topCursor,
      hasTopCursorOnly,
      hasShowAlert,
      hasClearCache,
      removedEntryIds,
      alertAvatars,
      atBottom: sawTerminateBottom && !hasValidBottom,
      terminatedHint: sawTerminateBottom,
    };
  }

  function getClassicReduxTimelineStatus(timelineId) {
    if (!timelineId) return null;
    const reduxStore = findClassicReduxStore();
    if (!reduxStore) return null;
    try {
      const st = reduxStore.getState();
      const urt = st && st.urt && st.urt[timelineId];
      if (!urt) return null;
      return {
        entriesLen: isPageArray(urt.entries) ? urt.entries.length : 0,
        atBottom: Boolean(urt.terminatedStatus && urt.terminatedStatus.atBottom),
      };
    } catch (_) {
      return null;
    }
  }

  function createNativeSectionGuard() {
    let guardedSec = null;
    const onPlayCapture = (e) => {
      const v = e && e.target;
      if (!v || v.tagName !== 'VIDEO') return;
      if (v.classList.contains('xenh-masonry-video') || isVideoProtectedFromRelease(v)) return;
      try {
        v.pause();
      } catch (_) {}
    };

    const hide = (sec) => {
      if (!sec) return;
      if (
        sec.id === 'xenh-masonry-host' ||
        sec.id === 'xenh-profile-likes-feed' ||
        (typeof sec.closest === 'function' && sec.closest('#xenh-masonry-host, #xenh-profile-likes-feed')) ||
        (typeof sec.querySelector === 'function' && sec.querySelector('#xenh-masonry-host, #xenh-profile-likes-feed'))
      ) {
        return;
      }
      if (guardedSec === sec && sec.getAttribute('data-xenh-masonry-hidden-section') === '1') return;
      if (guardedSec && guardedSec !== sec) release();
      guardedSec = sec;
      for (const v of sec.querySelectorAll('video')) {
        if (!v.classList.contains('xenh-masonry-video') && !isVideoProtectedFromRelease(v)) {
          try {
            v.pause();
          } catch (_) {}
        }
      }
      sec.addEventListener('play', onPlayCapture, true);
      sec.setAttribute('data-xenh-masonry-hidden-section', '1');
    };

    const release = () => {
      if (!guardedSec) return;
      try {
        guardedSec.removeEventListener('play', onPlayCapture, true);
        guardedSec.removeAttribute('data-xenh-masonry-hidden-section');
      } catch (_) {}
      guardedSec = null;
    };

    return { hide, release, getSection: () => guardedSec };
  }

  // ---- Top-level DI Feature Coordinator -----------------------------------
  function createMasonryFeature() {
    const MAX_CACHED_SESSIONS = 8;
    const store = createFeedStore();
    store.subscribe(event => {
      if (event.type !== 'viewer' || store.getAccountUid() !== state.inlineLikes.accountUid) return;
      const item =
        state.inlineLikes.itemsById?.get(event.tweetId) ||
        state.inlineLikes.items.find(tw => tw.tweetId === event.tweetId);
      if (!item) return;
      for (const field of Object.keys(viewerActions)) {
        const count = viewerActions[field][0];
        if (typeof event.viewer[field] === 'boolean') item[field] = event.viewer[field];
        if (typeof event.viewer[count] === 'number') item[count] = event.viewer[count];
      }
    });
    const layout = createMasonryLayoutEngine();
    const translationCtrl = createMasonryTranslationController();
    const media = createMediaPlaybackController({
      getAutoplayEnabled: () => Boolean(state.config.profileLikesAutoplayVideos),
    });
    const sectionGuard = createNativeSectionGuard();

    const timelineSessions = new Map(); // feedKey -> sessionObj (LRU)
    const dismissedTweetIdsByFeed = new Map(); // feedKey -> Set<tweetId> (bounded)
    const deletedTweetIds = new Set(); // account-scoped deleted tweet IDs
    const mutedAuthorIdsByAccount = new Map(); // accountUid -> Map<authorId, mutedAtMs>
    const MUTE_RECONCILE_GRACE_MS = 15_000;
    const MAX_DISMISSED_PER_FEED = 400;
    const resolveAccountUidForFeed = (feedKey) => {
      const sess = feedKey ? timelineSessions.get(feedKey) : null;
      if (sess && sess.accountUid) return String(sess.accountUid);
      const fk = String(feedKey || '');
      const lastColon = fk.lastIndexOf(':');
      if (lastColon > 0) {
        const tail = fk.slice(lastColon + 1);
        if (/^\d+$/.test(tail)) return tail;
      }
      return String(getLoggedInUserId() || '');
    };
    const markAuthorMuted = (accountUid, authorId, mutedAtMs = Date.now()) => {
      const uid = String(accountUid || '').trim();
      const aid = String(authorId || '').trim();
      if (!uid || !aid) return;
      let map = mutedAuthorIdsByAccount.get(uid);
      if (!map) {
        map = new Map();
        mutedAuthorIdsByAccount.set(uid, map);
      }
      map.set(aid, Number(mutedAtMs) || Date.now());
    };
    const unmarkAuthorMuted = (accountUid, authorId) => {
      const uid = String(accountUid || '').trim();
      const aid = String(authorId || '').trim();
      if (!uid || !aid) return;
      const map = mutedAuthorIdsByAccount.get(uid);
      if (map) {
        map.delete(aid);
        if (map.size === 0) mutedAuthorIdsByAccount.delete(uid);
      }
    };
    const isAuthorMutedForFeed = (feedKey, authorId, authorHandle = '', authorMuting = null) => {
      const aid = String(authorId || '').trim();
      if (!aid) return false;
      const uid = resolveAccountUidForFeed(feedKey);
      const map = uid ? mutedAuthorIdsByAccount.get(uid) : null;
      if (!map || !map.has(aid)) return false;
      if (authorMuting === false) {
        const mutedAt = map.get(aid) || 0;
        if (Date.now() - mutedAt > MUTE_RECONCILE_GRACE_MS) {
          unmarkAuthorMuted(uid, aid);
          return false;
        }
      }
      const sess = feedKey ? timelineSessions.get(feedKey) : null;
      const fk = String(feedKey || '').toLowerCase();
      const h = String(authorHandle || '').trim().toLowerCase();
      const isProfileFeed = Boolean(
        (sess && sess.routeKind && sess.routeKind.startsWith('profile_')) || fk.startsWith('profile_')
      );
      if (isProfileFeed && h && fk.includes(`:${h}:`)) return false;
      return true;
    };
    const isTweetDismissedForFeed = (feedKey, tweetId) => {
      const tid = String(tweetId || '');
      if (!tid) return false;
      if (deletedTweetIds.has(tid)) return true;
      const set = feedKey ? dismissedTweetIdsByFeed.get(feedKey) : null;
      return Boolean(set && set.has(tid));
    };
    const markTweetDismissed = (feedKey, tweetId, actionKind = 'feedback') => {
      const tid = String(tweetId || '');
      if (!tid) return;
      if (actionKind === 'delete') {
        deletedTweetIds.add(tid);
        return;
      }
      if (!feedKey) return;
      let set = dismissedTweetIdsByFeed.get(feedKey);
      if (!set) {
        set = new Set();
        dismissedTweetIdsByFeed.set(feedKey, set);
      }
      if (set.size >= MAX_DISMISSED_PER_FEED && !set.has(tid)) {
        const oldest = set.values().next().value;
        if (oldest !== undefined) set.delete(oldest);
      }
      set.add(tid);
    };
    const unmarkTweetDismissed = (feedKey, tweetId) => {
      const tid = String(tweetId || '');
      if (!tid || !feedKey) return;
      const set = dismissedTweetIdsByFeed.get(feedKey);
      if (set) set.delete(tid);
    };
    const filterNormForDismissals = (feedKey, norm) => {
      if (!norm || !norm.entry) return null;
      if (norm.entry.kind === 'thread' && Array.isArray(norm.entry.threadTweetIds) && norm.entry.threadTweetIds.length > 0) {
        const srcTweets = Array.isArray(norm.extraTweets) && norm.extraTweets.length > 0 ? norm.extraTweets : norm.tweet ? [norm.tweet] : [];
        const srcViewers = Array.isArray(norm.extraViewers) && norm.extraViewers.length > 0 ? norm.extraViewers : norm.viewer ? [norm.viewer] : [];
        const twMap = new Map();
        for (let i = 0; i < srcTweets.length; i++) {
          const tw = srcTweets[i];
          if (tw && tw.id) twMap.set(String(tw.id), tw);
        }
        const keptIds = norm.entry.threadTweetIds.filter((id) => {
          const sid = String(id);
          if (isTweetDismissedForFeed(feedKey, sid)) return false;
          const tw = twMap.get(sid);
          if (tw && isAuthorMutedForFeed(feedKey, tw.authorId, tw.authorHandle, tw.authorMuting)) return false;
          return true;
        });
        if (keptIds.length === norm.entry.threadTweetIds.length) return norm;
        if (keptIds.length === 0) return null;
        const keptSet = new Set(keptIds.map(String));
        const keptTweets = srcTweets.filter((tw) => tw && keptSet.has(String(tw.id)));
        const keptViewers = srcViewers.filter((vw) => vw && keptSet.has(String(vw.id)));
        const rebuiltEntry = rebuildPrunedThreadEntry(norm.entry, keptIds, twMap);
        if (!rebuiltEntry) return null;
        const focalTw = twMap.get(String(rebuiltEntry.tweetId)) || keptTweets[keptTweets.length - 1] || norm.tweet;
        const focalVw = keptViewers.find((vw) => vw && focalTw && String(vw.id) === String(focalTw.id)) || keptViewers[keptViewers.length - 1] || norm.viewer;
        if (!focalTw) return null;
        return {
          entry: rebuiltEntry,
          tweet: focalTw,
          viewer: focalVw,
          extraTweets: keptTweets.length > 0 ? keptTweets : [focalTw],
          extraViewers: keptViewers.length > 0 ? keptViewers : focalVw ? [focalVw] : [],
        };
      }
      const tid = String((norm.tweet && norm.tweet.id) || norm.entry.tweetId || '');
      if (tid && isTweetDismissedForFeed(feedKey, tid)) return null;
      if (norm.tweet && isAuthorMutedForFeed(feedKey, norm.tweet.authorId, norm.tweet.authorHandle, norm.tweet.authorMuting)) {
        return null;
      }
      return norm;
    };
    let failedSections = new WeakMap(); // sectionEl -> { feedKey, attempts, retryAfter }
    let failedSectionRetryTimer = 0;
    let lastConfirmedBaseLoc = null; // { pathname, search }
    let overlayGraceUntil = 0;
    let overlayRecheckTimer = 0;
    let transientRecovery = null; // { feedKey, accountUid, startedAt, attempts, timer }
    const clearTransientRecovery = () => {
      if (transientRecovery && transientRecovery.timer) {
        clearTimeout(transientRecovery.timer);
      }
      transientRecovery = null;
    };
    const clearOverlayRecheck = () => {
      if (overlayRecheckTimer) {
        clearTimeout(overlayRecheckTimer);
        overlayRecheckTimer = 0;
      }
      if (failedSectionRetryTimer) {
        clearTimeout(failedSectionRetryTimer);
        failedSectionRetryTimer = 0;
      }
    };
    const getEffectiveMasonryLocation = () => {
      const hasActiveHost = Boolean(
        (activeMode === 'timeline' && activeTimelineCtx?.hostEl?.isConnected) ||
          (activeMode === 'likes' && activeLikesCtx?.hostEl?.isConnected)
      );
      if (typeof resolveMasonryEffectiveLocation === 'function') {
        const eff = resolveMasonryEffectiveLocation({
          fallbackLocation: lastConfirmedBaseLoc,
          hasActiveMasonry: hasActiveHost,
        });
        if (eff.isOverlay) {
          if (!eff.strong && overlayGraceUntil === 0) {
            overlayGraceUntil = Date.now() + 450;
            clearOverlayRecheck();
            overlayRecheckTimer = setTimeout(() => {
              overlayRecheckTimer = 0;
              const reEff = resolveMasonryEffectiveLocation({
                fallbackLocation: lastConfirmedBaseLoc,
                hasActiveMasonry: Boolean(
                  (activeMode === 'timeline' && activeTimelineCtx?.hostEl?.isConnected) ||
                    (activeMode === 'likes' && activeLikesCtx?.hostEl?.isConnected)
                ),
              });
              if (reEff.isOverlay && !reEff.strong) {
                // Grace elapsed and no native overlay dialog mounted: let normal route sync decide.
                overlayGraceUntil = -1;
                if (typeof scheduleScan === 'function') scheduleScan();
                else syncTimelinePage();
              }
            }, 480);
          }
          if (!eff.strong && overlayGraceUntil === -1) {
            return {
              isOverlay: false,
              strong: false,
              pathname: String((typeof location !== 'undefined' && location.pathname) || ''),
              search: String((typeof location !== 'undefined' && location.search) || ''),
              overlayPathname: '',
            };
          }
          return eff;
        }
        overlayGraceUntil = 0;
        clearOverlayRecheck();
        return eff;
      }
      return {
        isOverlay: false,
        strong: false,
        pathname: String((typeof location !== 'undefined' && location.pathname) || ''),
        search: String((typeof location !== 'undefined' && location.search) || ''),
        overlayPathname: '',
      };
    };
    const isSectionTemporarilyFailed = (sec, feedKey) => {
      if (!sec) return false;
      const rec = failedSections.get(sec);
      if (!rec) return false;
      if (rec.feedKey !== feedKey) {
        failedSections.delete(sec);
        return false;
      }
      if (rec.attempts >= 3) return true;
      return Date.now() < rec.retryAfter;
    };
    const recordSectionMountFailure = (sec, feedKey) => {
      if (!sec) return;
      const prev = failedSections.get(sec);
      const attempts = prev && prev.feedKey === feedKey ? prev.attempts + 1 : 1;
      const delayMs = 350 * attempts;
      failedSections.set(sec, { feedKey, attempts, retryAfter: Date.now() + delayMs });
      if (attempts < 3) {
        if (failedSectionRetryTimer) clearTimeout(failedSectionRetryTimer);
        failedSectionRetryTimer = setTimeout(() => {
          failedSectionRetryTimer = 0;
          if (typeof scheduleScan === 'function') scheduleScan();
          else syncTimelinePage();
        }, delayMs + 40);
      }
    };
    const holdTransientRecovery = (tlRoute, reason) => {
      if (
        activeMode !== 'timeline' ||
        !activeTimelineCtx ||
        !tlRoute ||
        tlRoute.pending ||
        activeTimelineCtx.feedKey !== tlRoute.feedKey ||
        !state.config.enableMasonryFeed ||
        !isPageEnabled(tlRoute.pageKey)
      ) {
        return false;
      }
      const sess = timelineSessions.get(tlRoute.feedKey);
      const hostAlive = Boolean(activeTimelineCtx.hostEl?.isConnected);
      if (hostAlive && (!sess || (sess.entries.length === 0 && !sess.emptyAfterDismiss))) return false;
      const uid = String(getLoggedInUserId() || '');
      if (sess && sess.accountUid && uid && sess.accountUid !== uid) return false;
      const now = Date.now();
      if (
        !transientRecovery ||
        transientRecovery.feedKey !== tlRoute.feedKey ||
        transientRecovery.accountUid !== uid
      ) {
        clearTransientRecovery();
        transientRecovery = { feedKey: tlRoute.feedKey, accountUid: uid, startedAt: now, attempts: 0, timer: 0 };
      }
      if (transientRecovery.attempts >= 6 || now - transientRecovery.startedAt > 1800) {
        clearTransientRecovery();
        return false;
      }
      if (!hostAlive) {
        const primary = getPrimaryColumn() || document.querySelector('main');
        if (primary) {
          setTransitioningClass(true);
          const found = findMasonryTimelineSection(primary, tlRoute.kind);
          const hostEl = ensureHostMountedForTransition(primary, null, found?.tablist || null);
          if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) {
            view.mount(hostEl);
            activeTimelineCtx.hostEl = hostEl;
          }
          view.syncShellDecorations();
        }
      }
      if (!transientRecovery.timer) {
        transientRecovery.attempts++;
        transientRecovery.timer = setTimeout(() => {
          if (transientRecovery) transientRecovery.timer = 0;
          if (typeof scheduleScan === 'function') scheduleScan();
          else syncTimelinePage();
        }, 220);
      }
      return true;
    };
    let activeMode = ''; // '' | 'likes' | 'timeline'
    let lastNativeSensitiveAllowed = false;
    let activeLikesCtx = null; // { route, hostEl, tablist, anchorLink }
    let activeTimelineCtx = null; // { route, feedKey, hostEl, nativeSec, tablist, anchorLink }
    let lastLikesSig = '';
    let homeTabObserver = null;
    let homeTabObservedEl = null;
    let homeTabClickHandler = null;
    let homeTabSyncTimer = 0;
    const homeTabFollowupTimers = new Set();
    let relayHomeWatchTimer = 0;
    let relayHomeVisHandler = null;
    let transitionEpoch = 0;
    let transitionState = null; // { epoch, phase, mode, pendingHomeTab, targetShellKey, targetPageKey, targetKind, feedKey, route, accountUid, source*, cachedSwap, startedAt, timer }
    let emptyNativeKeepSec = null;
    let scrollTransitionEpoch = 0;
    let scrollTransition = null;
    let pendingShellHandoff = null; // { shellKey, feedKey, accountUid, metrics, ts }
    const likesAnchors = new Map(); // feedKey -> { anchor, headerScrollTop }

    const clearEmptyNativeKeepMark = () => {
      if (emptyNativeKeepSec) {
        try {
          emptyNativeKeepSec.removeAttribute('data-xenh-masonry-keep-empty');
        } catch (_) {}
        emptyNativeKeepSec = null;
      }
    };

    const setTransitioningClass = (on) => {
      try {
        document.documentElement.classList.toggle('xenh-masonry-transitioning', Boolean(on));
      } catch (_) {}
    };

    const clearTransitionState = ({ keepClass = false } = {}) => {
      if (transitionState && transitionState.timer) {
        clearTimeout(transitionState.timer);
      }
      transitionState = null;
      if (!keepClass) setTransitioningClass(false);
    };

    const findHeaderTablistIn = (primary) => {
      if (!primary) return null;
      const tablists = Array.from(primary.querySelectorAll('[role="tablist"]'));
      return tablists.find((el) => !el.closest('section, #xenh-masonry-host, #xenh-profile-likes-feed') && Boolean(el.querySelector('[role="tab"]'))) || null;
    };

    const isTablistStillSource = (tr, tablist) => {
      if (!tr || !tablist) return false;
      if (tr.sourceTablist && tablist === tr.sourceTablist) {
        if (!Array.isArray(tr.sourceTabs) || tr.sourceTabs.length === 0) return true;
        const curTabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        return curTabs.length > 0 && curTabs.every((t) => tr.sourceTabs.includes(t));
      }
      return false;
    };

    const captureSourceDomSnapshot = (targetMeta = null) => {
      const primary = getPrimaryColumn() || document.querySelector('main');
      // When leaving an active Masonry view, trust ONLY the tracked activeTimelineCtx / activeLikesCtx nodes.
      // Never query `primary` as fallback if they already detached: on Classic X, React replaces
      // `[data-testid="primaryColumn"]` synchronously BEFORE `navigatesuccess`, so querying `primary`
      // would mis-capture the destination page's brand-new <section> and tablist as "source"!
      if (activeMode === 'timeline' && activeTimelineCtx) {
        const curTablist = activeTimelineCtx.tablist || null;
        return {
          sourcePrimary: activeTimelineCtx.hostEl?.closest?.('[data-testid="primaryColumn"], main') || null,
          sourceNativeSec: activeTimelineCtx.nativeSec || sectionGuard.getSection() || null,
          sourceTablist: curTablist,
          sourceTabs: curTablist && curTablist.isConnected ? Array.from(curTablist.querySelectorAll('[role="tab"]')) : [],
          sourceHost: activeTimelineCtx.hostEl || null,
        };
      }
      if (activeMode === 'likes' && activeLikesCtx) {
        const curTablist = activeLikesCtx.tablist || null;
        return {
          sourcePrimary: activeLikesCtx.hostEl?.closest?.('[data-testid="primaryColumn"], main') || null,
          sourceNativeSec: sectionGuard.getSection() || null,
          sourceTablist: curTablist,
          sourceTabs: curTablist && curTablist.isConnected ? Array.from(curTablist.querySelectorAll('[role="tab"]')) : [],
          sourceHost: activeLikesCtx.hostEl || null,
        };
      }
      // Cold entry from a non-masonry page (Explore / Notifications / Tweet detail):
      // If React already rendered the destination page before navigatesuccess (Classic X), do not
      // treat the newly mounted destination DOM as outgoing source DOM.
      if (primary && targetMeta) {
        if (targetMeta.kind === 'home') {
          const alreadyHome = Boolean(
            primary.querySelector(
              '[data-testid="tweetTextarea_0"], [data-testid="tweetButtonInline"], form:has(textarea, [contenteditable="true"])'
            )
          );
          if (alreadyHome) {
            return { sourcePrimary: null, sourceNativeSec: null, sourceTablist: null, sourceTabs: [], sourceHost: null };
          }
        } else if (targetMeta.pageKey === 'profile') {
          const targetHandle = String(targetMeta.route?.handle || '').toLowerCase();
          const alreadyProfile = Boolean(
            primary.querySelector('[data-testid="UserName"]') ||
              (targetHandle &&
                Array.from(primary.querySelectorAll('a[href$="/photo"]')).some(
                  (a) =>
                    !a.closest('article, section, nav, [role="tablist"], [role="dialog"], #xenh-masonry-host, #xenh-profile-likes-feed') &&
                    String(a.getAttribute('href') || '').toLowerCase().startsWith(`/${targetHandle}/`)
                ))
          );
          if (alreadyProfile) {
            return { sourcePrimary: null, sourceNativeSec: null, sourceTablist: null, sourceTabs: [], sourceHost: null };
          }
        }
      }
      const curSec = primary ? primary.querySelector('section:not(#xenh-masonry-host):not(#xenh-profile-likes-feed)') : null;
      const curTablist = findHeaderTablistIn(primary);
      return {
        sourcePrimary: primary || null,
        sourceNativeSec: curSec || null,
        sourceTablist: curTablist || null,
        sourceTabs: curTablist ? Array.from(curTablist.querySelectorAll('[role="tab"]')) : [],
        sourceHost: null,
      };
    };

    const isSourceDomStillConnected = (snap) =>
      Boolean(
        snap &&
          ((snap.sourceHost && snap.sourceHost.isConnected) ||
            (snap.sourceNativeSec && snap.sourceNativeSec.isConnected) ||
            (snap.sourceTablist && snap.sourceTablist.isConnected))
      );

    const isShellSwapDetected = (tr, primary) => {
      if (!tr) return true;
      if (tr.sourceHost && !tr.sourceHost.isConnected) return true;
      if (tr.sourceNativeSec && !tr.sourceNativeSec.isConnected) return true;
      if (tr.sourceTablist && !tr.sourceTablist.isConnected) return true;
      if (tr.sourcePrimary && primary && primary !== tr.sourcePrimary) return true;
      if (!primary) return false;
      if (tr.targetKind === 'home') {
        const tl = findHeaderTablistIn(primary);
        if (tl && !isTablistStillSource(tr, tl)) return true;
        const hasComposer = Boolean(
          primary.querySelector(
            '[data-testid="tweetTextarea_0"], [data-testid="tweetButtonInline"], form:has(textarea, [contenteditable="true"])'
          )
        );
        if (hasComposer && tr.sourceShellKey !== tr.targetShellKey) return true;
        const sec = primary.querySelector('section:not(#xenh-masonry-host):not(#xenh-profile-likes-feed)');
        if (sec && sec !== tr.sourceNativeSec) {
          const ctrl = findClassicTimelineController(sec);
          if (ctrl && (ctrl.timelineId === 'home-graphQL' || ctrl.timelineId === 'home-graphQL-latest')) return true;
          const relay = sec.querySelector('li[data-index]') ? relayTimelineFor(sec) : null;
          if (relay && /^(?:HomeTimeline|HomeLatestTimeline(?:Query)?)$/i.test(relay.operation || '')) return true;
        }
        return false;
      }
      if (tr.targetPageKey === 'profile') {
        const tl = findHeaderTablistIn(primary);
        if (tl && !isTablistStillSource(tr, tl)) return true;
        const hasProfileHdr = Boolean(
          primary.querySelector('[data-testid="UserName"]') ||
            Array.from(primary.querySelectorAll('a[href$="/photo"]')).some(
              (a) => !a.closest('article, section, nav, [role="tablist"], [role="dialog"], #xenh-masonry-host, #xenh-profile-likes-feed')
            )
        );
        if (hasProfileHdr && !String(tr.sourceShellKey || '').startsWith('["profile",')) return true;
        const sec = primary.querySelector('section:not(#xenh-masonry-host):not(#xenh-profile-likes-feed)');
        if (sec && sec !== tr.sourceNativeSec) return true;
        return false;
      }
      const found = findMasonryTimelineSection(primary, tr.targetKind);
      if (found && found.nativeSec && found.nativeSec !== tr.sourceNativeSec) return true;
      if (found && found.tablist && !isTablistStillSource(tr, found.tablist)) return true;
      return false;
    };

    const detachRelayHomeWatcher = () => {
      if (relayHomeWatchTimer) {
        clearInterval(relayHomeWatchTimer);
        relayHomeWatchTimer = 0;
      }
      if (relayHomeVisHandler) {
        try {
          document.removeEventListener('visibilitychange', relayHomeVisHandler);
        } catch (_) {}
        relayHomeVisHandler = null;
      }
    };

    const getTimelineCooldownUntil = (uid) => {
      const accountUid = String(uid || getLoggedInUserId() || '').trim();
      return accountUid ? getAccountCooldownUntil(accountUid, 'timeline') : 0;
    };

    const detachHomeTabWatcher = () => {
      if (homeTabSyncTimer) {
        clearTimeout(homeTabSyncTimer);
        homeTabSyncTimer = 0;
      }
      for (const tid of homeTabFollowupTimers) clearTimeout(tid);
      homeTabFollowupTimers.clear();
      if (homeTabObserver) {
        try {
          homeTabObserver.disconnect();
        } catch (_) {}
        homeTabObserver = null;
      }
      if (homeTabObservedEl && homeTabClickHandler) {
        try {
          homeTabObservedEl.removeEventListener('click', homeTabClickHandler, true);
        } catch (_) {}
      }
      homeTabObservedEl = null;
      homeTabClickHandler = null;
    };

    const isWatchedInlineTabPath = () => {
      const p = getEffectiveMasonryLocation().pathname;
      return /^\/home\/?$/i.test(p) || /^\/i\/communities\/\d+(?:\/(?:latest|media))?\/?$/i.test(p);
    };

    const attachHomeTabWatcher = (tablistEl) => {
      if (!tablistEl || !tablistEl.isConnected) {
        detachHomeTabWatcher();
        return;
      }
      if (homeTabObservedEl === tablistEl && homeTabObserver) return;
      detachHomeTabWatcher();
      homeTabObservedEl = tablistEl;
      const scheduleHomeTabSync = (delay = 0) => {
        if (homeTabSyncTimer) clearTimeout(homeTabSyncTimer);
        homeTabSyncTimer = setTimeout(() => {
          homeTabSyncTimer = 0;
          if (isWatchedInlineTabPath()) {
            syncTimelinePage(null);
          } else {
            detachHomeTabWatcher();
          }
        }, delay);
      };
      homeTabClickHandler = (e) => {
        const tgt = e && e.target;
        const tabEl = tgt && tgt.closest ? tgt.closest('[role="tab"]') : null;
        if (tabEl) {
          const alreadySelected = String(tabEl.getAttribute('aria-selected') || '').toLowerCase() === 'true';
          if (!alreadySelected && activeMode === 'timeline') {
            setTransitioningClass(true);
            Promise.resolve().then(() => {
              if (isWatchedInlineTabPath()) syncTimelinePage(null);
            });
            requestAnimationFrame(() => {
              if (isWatchedInlineTabPath()) syncTimelinePage(null);
            });
          }
          scheduleHomeTabSync(30);
          for (const ms of [180, 420]) {
            const tid = setTimeout(() => {
              homeTabFollowupTimers.delete(tid);
              if (isWatchedInlineTabPath()) syncTimelinePage(null);
            }, ms);
            homeTabFollowupTimers.add(tid);
          }
        }
      };
      tablistEl.addEventListener('click', homeTabClickHandler, true);
      if (typeof MutationObserver === 'function') {
        homeTabObserver = new MutationObserver(() => scheduleHomeTabSync(16));
        homeTabObserver.observe(tablistEl, {
          subtree: true,
          attributes: true,
          attributeFilter: ['aria-selected'],
        });
      }
    };

    const resolveHomeTabState = (primaryEl) => {
      const primary = primaryEl || getPrimaryColumn() || document.querySelector('main');
      const isPendingHome = Boolean(transitionState && transitionState.pendingHomeTab);
      if (primary) {
        const headerTablist = findHeaderTablistIn(primary);
        const staleTablist = Boolean(isPendingHome && isTablistStillSource(transitionState, headerTablist));
        if (headerTablist && !staleTablist) {
          const tabs = Array.from(headerTablist.querySelectorAll('[role="tab"]'));
          if (tabs.length >= 2) {
            const selectedIdx = tabs.findIndex(
              (el) => String(el.getAttribute('aria-selected') || '').toLowerCase() === 'true'
            );
            if (selectedIdx === -1 && activeMode === 'timeline' && activeTimelineCtx?.route?.kind === 'home') {
              const prevR = activeTimelineCtx.route;
              return {
                homeTab: prevR.homeTab || 'for_you',
                expectedTimelineId: prevR.expectedTimelineId || '',
                pinnedKey: prevR.pinnedKey || '',
              };
            }
            if (selectedIdx === 0) {
              return { homeTab: 'for_you', expectedTimelineId: 'home-graphQL', pinnedKey: '' };
            }
            if (selectedIdx === 1) {
              return { homeTab: 'following', expectedTimelineId: 'home-graphQL-latest', pinnedKey: '' };
            }
            if (selectedIdx >= 2) {
              const tabEl = tabs[selectedIdx];
              const tabLabel = String((tabEl && tabEl.textContent) || '')
                .replace(/\s+/g, ' ')
                .trim()
                .slice(0, 64);
              return {
                homeTab: 'pinned',
                expectedTimelineId: '',
                pinnedKey: `${selectedIdx}:${tabLabel}`,
              };
            }
          }
        }
        // Fallback when tablist is not yet mounted (or still belongs to previous page): check active native section controller / Relay op
        const sec = primary.querySelector('section:not(#xenh-masonry-host):not(#xenh-profile-likes-feed)');
        const staleSec = Boolean(isPendingHome && transitionState.sourceNativeSec && sec === transitionState.sourceNativeSec);
        if (sec && !staleSec) {
          const ctrl = findClassicTimelineController(sec);
          if (ctrl && ctrl.timelineId === 'home-graphQL-latest') {
            return { homeTab: 'following', expectedTimelineId: 'home-graphQL-latest', pinnedKey: '' };
          }
          if (ctrl && ctrl.timelineId === 'home-graphQL') {
            return { homeTab: 'for_you', expectedTimelineId: 'home-graphQL', pinnedKey: '' };
          }
          const relay = sec.querySelector('li[data-index]') ? relayTimelineFor(sec) : null;
          if (relay && /^HomeLatestTimeline(?:Query)?$/i.test(relay.operation || '')) {
            return { homeTab: 'following', expectedTimelineId: 'home-graphQL-latest', pinnedKey: '' };
          }
          if (relay && /^HomeTimeline$/i.test(relay.operation || '')) {
            return { homeTab: 'for_you', expectedTimelineId: 'home-graphQL', pinnedKey: '' };
          }
        }
        if (isPendingHome) {
          return { pending: true };
        }
      } else if (isPendingHome) {
        return { pending: true };
      }
      return { homeTab: 'for_you', expectedTimelineId: 'home-graphQL', pinnedKey: '' };
    };

    const getOrCreateTimelineSession = (feedKey, accountUid, routeMeta = null) => {
      let sess = timelineSessions.get(feedKey);
      if (sess) {
        // Refresh LRU recency
        timelineSessions.delete(feedKey);
        timelineSessions.set(feedKey, sess);
        if (routeMeta && routeMeta.capabilities) {
          sess.capabilities = routeMeta.capabilities;
        }
        if (routeMeta && routeMeta.expectedTimelineId) {
          sess.expectedTimelineId = routeMeta.expectedTimelineId;
        }
        return sess;
      }
      sess = {
        feedKey,
        routeKind: (routeMeta && routeMeta.kind) || '',
        pageKey: (routeMeta && routeMeta.pageKey) || '',
        expectedTimelineId: (routeMeta && routeMeta.expectedTimelineId) || '',
        capabilities: (routeMeta && routeMeta.capabilities) || {
          nativePagination: true,
          directPagination: true,
        },
        accountUid,
        entries: [],
        tweets: [],
        viewers: [],
        seenIds: new Set(),
        bottomCursor: '',
        topCursor: '',
        knownBottomCursors: new Set(),
        knownTopCursors: new Set(),
        pendingTopItems: [],
        pendingTopSeenIds: new Set(),
        pendingAlertAvatars: [],
        hasNewAlert: false,
        reachedEnd: false,
        loading: false,
        error: '',
        lastReqMeta: null, // { url, method, opName }
        savedAnchor: null,
        savedHeaderScrollTop: null,
        savedLayoutWidth: 0,
        savedLayoutCols: 0,
        emptyPages: 0,
        emptyAfterDismiss: false,
        dismissAutoPageTries: 0,
        nativePendingUntil: 0,
        updatedAt: Date.now(),
      };
      if (timelineSessions.size >= MAX_CACHED_SESSIONS) {
        const oldestKey = timelineSessions.keys().next().value;
        if (oldestKey !== undefined) timelineSessions.delete(oldestKey);
      }
      timelineSessions.set(feedKey, sess);
      return sess;
    };

    const normalizeSearchProduct = (rawF) => {
      const f = String(rawF || '').trim().toLowerCase();
      if (!f || f === 'top') return 'top';
      if (f === 'live' || f === 'latest') return 'live';
      if (f === 'media') return 'media';
      // Exclude non-tweet tabs ('user', 'people', 'list', 'lists', etc.)
      return '';
    };

    const canonicalSearchParams = (searchStr) => {
      const params = new URLSearchParams(searchStr);
      for (const name of ['q', 'f', 'src']) params.delete(name);
      params.sort();
      return [...params];
    };

    const buildSearchFeedKey = (rawQuery, product, searchStr, uid) =>
      'search:' + JSON.stringify([uid, product, rawQuery, canonicalSearchParams(searchStr)]);

    const buildMasonryShellKey = (route) => {
      if (!route || typeof route !== 'object') return '';
      const uid = String(route.accountUid || '');
      const kind = String(route.kind || '');
      if (kind === 'home') return JSON.stringify(['home', uid]);
      if (
        kind === 'profile_posts' ||
        kind === 'profile_replies' ||
        kind === 'profile_reposts' ||
        kind === 'profile_media' ||
        kind === 'profile_highlights' ||
        kind === 'profile_articles' ||
        kind === 'profile_subs' ||
        kind === 'likes'
      ) {
        const h = String(route.handle || '').toLowerCase();
        return h ? JSON.stringify(['profile', uid, h]) : '';
      }
      if (kind === 'history_likes') {
        const h = String(route.handle || '').toLowerCase();
        return h ? JSON.stringify(['profile', uid, h]) : JSON.stringify(['history_likes', uid]);
      }
      if (kind === 'communities') {
        return route.communityId
          ? JSON.stringify(['community', uid, String(route.communityId)])
          : JSON.stringify(['communities', uid]);
      }
      if (kind === 'search') {
        return JSON.stringify(['search', uid, String(route.query || ''), route.searchShellParams || []]);
      }
      if (kind === 'bookmarks') return JSON.stringify(['bookmarks', uid]);
      if (kind === 'lists') return JSON.stringify(['list', uid, String(route.listId || '')]);
      if (kind === 'quotes') return JSON.stringify(['quotes', uid, String(route.tweetId || '')]);
      if (kind === 'notifications') return JSON.stringify(['notifications', uid]);
      return '';
    };

    const isSameShellSwitch = (srcShellKey, dstShellKey, srcFeedKey, dstFeedKey) =>
      Boolean(srcShellKey && dstShellKey && srcShellKey === dstShellKey && srcFeedKey !== dstFeedKey);

    const computeSubTabTargetScroll = ({
      sameShell,
      sourceScrollTop = 0,
      sourceStageOffsetTop = 0,
      sourceStickyInset = 0,
      targetStageOffsetTop = 0,
      targetStickyInset = 0,
      hasSavedAnchor = false,
      savedHeaderScrollTop = null,
      forceTop = false,
    }) => {
      if (forceTop) return { mode: 'top', top: 0 };
      if (hasSavedAnchor) return { mode: 'anchor', top: null };
      if (sameShell) {
        const srcTop = Math.max(0, Math.round(Number(sourceScrollTop) || 0));
        const srcFeedStart = Math.max(0, Math.round((Number(sourceStageOffsetTop) || 0) - (Number(sourceStickyInset) || 0)));
        const dstFeedStart = Math.max(0, Math.round((Number(targetStageOffsetTop) || 0) - (Number(targetStickyInset) || 0)));
        if (srcTop <= srcFeedStart + 8) {
          return { mode: 'preserve_header', top: Math.min(srcTop, dstFeedStart > 0 ? dstFeedStart : srcTop) };
        }
        return { mode: 'feed_start', top: dstFeedStart };
      }
      if (typeof savedHeaderScrollTop === 'number' && Number.isFinite(savedHeaderScrollTop) && savedHeaderScrollTop >= 0) {
        return { mode: 'saved_header', top: Math.round(savedHeaderScrollTop) };
      }
      return { mode: 'top', top: 0 };
    };

    const resolveTimelineRoute = (preRoute) => {
      const out = resolveTimelineRouteImpl(preRoute);
      if (out) out.shellKey = buildMasonryShellKey(out);
      return out;
    };

    const resolveTimelineRouteImpl = (preRoute) => {
      if (isInlineLikesViewRequested()) return null;
      const uid = String(getLoggedInUserId() || '');
      const effLoc = getEffectiveMasonryLocation();
      const pathname = String(effLoc.pathname || '');
      const search = String(effLoc.search || '');
      if (!effLoc.isOverlay && pathname) {
        lastConfirmedBaseLoc = { pathname, search };
      }

      // 0. Home Timeline (/home — For You, Following & pinned community/list tabs without URL change)
      if (/^\/home\/?$/i.test(pathname)) {
        const tabState = resolveHomeTabState();
        if (!tabState) return null;
        if (tabState.pending) {
          return {
            kind: 'home',
            pageKey: 'home',
            pending: true,
            homeTab: '',
            pinnedKey: '',
            expectedTimelineId: '',
            feedKey: '',
            capabilities: { nativePagination: true, directPagination: false },
            accountUid: uid,
            handle: '',
          };
        }
        return {
          kind: 'home',
          pageKey: 'home',
          homeTab: tabState.homeTab,
          pinnedKey: tabState.pinnedKey || '',
          expectedTimelineId: tabState.expectedTimelineId,
          feedKey:
            tabState.homeTab === 'pinned'
              ? `home:pinned:${tabState.pinnedKey}:${uid}`
              : `home:${tabState.homeTab}:${uid}`,
          // Phase 3 policy: Home strictly prefers native onNearBottom() pagination + passive capture.
          capabilities: { nativePagination: true, directPagination: false },
          accountUid: uid,
          handle: '',
        };
      }

      // 1. Bookmarks (/i/bookmarks, Classic X redirect /i/history, and /i/bookmarks/<folderId>)
      if (/^\/i\/(?:bookmarks|history)\/?$/i.test(pathname)) {
        return {
          kind: 'bookmarks',
          pageKey: 'bookmarks',
          feedKey: `bookmarks:${uid}`,
          capabilities: { nativePagination: true, directPagination: true },
          accountUid: uid,
          handle: '',
        };
      }
      const bmFolderMatch = pathname.match(/^\/i\/bookmarks\/([A-Za-z0-9_-]+)\/?$/i);
      if (bmFolderMatch) {
        const folderId = bmFolderMatch[1];
        return {
          kind: 'bookmarks',
          pageKey: 'bookmarks',
          folderId,
          feedKey: `bookmarks:folder:${folderId}:${uid}`,
          capabilities: { nativePagination: true, directPagination: true },
          accountUid: uid,
          handle: '',
        };
      }

      // 2. History Likes (/i/history/likes, native redirect from /<self>/likes)
      if (/^\/i\/history\/likes\/?$/i.test(pathname)) {
        return {
          kind: 'history_likes',
          pageKey: 'profile',
          feedKey: `history_likes:${uid}`,
          capabilities: { nativePagination: true, directPagination: true },
          accountUid: uid,
          handle: '',
        };
      }

      // 3. Post Quotes (/<handle>/status/<id>/quotes — pure tweet timeline; exclude /retweets & /likes)
      const quotesMatch = pathname.match(/^\/([A-Za-z0-9_]{1,20})\/status\/(\d+)\/quotes\/?$/i);
      if (quotesMatch) {
        const tweetId = quotesMatch[2];
        return {
          kind: 'quotes',
          pageKey: 'quotes',
          tweetId,
          feedKey: `quotes:${tweetId}:${uid}`,
          capabilities: { nativePagination: true, directPagination: false },
          accountUid: uid,
          handle: quotesMatch[1],
        };
      }

      // 4. Search (/search?q=... — strictly allowlist tweet tabs: top / live / media)
      if (/^\/search\/?$/i.test(pathname)) {
        try {
          const sp = new URLSearchParams(search);
          const q = String(sp.get('q') || '');
          const product = normalizeSearchProduct(sp.get('f'));
          if (q.trim() && product) {
            return {
              kind: 'search',
              pageKey: 'search',
              query: q,
              product,
              searchShellParams: canonicalSearchParams(search),
              feedKey: buildSearchFeedKey(q, product, search, uid),
              // Phase 0 Gate 2 verified: SearchTimeline Direct without x-client-transaction-id returns 404.
              capabilities: { nativePagination: true, directPagination: false },
              accountUid: uid,
              handle: '',
            };
          }
        } catch (_) {}
        return null;
      }

      // 5. Lists (/i/lists/<numeric_id> — exclude /members, /followers, /<handle>/lists)
      const listMatch = pathname.match(/^\/i\/lists\/(\d+)\/?$/i);
      if (listMatch) {
        const listId = listMatch[1];
        return {
          kind: 'lists',
          pageKey: 'lists',
          listId,
          feedKey: `list:${listId}:${uid}`,
          capabilities: { nativePagination: true, directPagination: true },
          accountUid: uid,
          handle: '',
        };
      }

      // 6. Communities (/i/communities/<id>[/latest|/media] & /<handle|i>/communities[/explore])
      const commDetailMatch = pathname.match(/^\/i\/communities\/(\d+)(?:\/(latest|media))?\/?$/i);
      if (commDetailMatch) {
        const communityId = commDetailMatch[1];
        let commTab = (commDetailMatch[2] || '').toLowerCase();
        if (!commTab) {
          // Classic X keeps Top / Latest / Media on the same URL; read the selected header tab instead.
          commTab = 'top';
          const primaryEl = getPrimaryColumn() || document.querySelector('main');
          const headerTl = primaryEl
            ? Array.from(primaryEl.querySelectorAll('[role="tablist"]')).find(
                (el) => !el.closest('section, #xenh-masonry-host') && el.querySelector('[role="tab"]')
              )
            : null;
          if (headerTl) {
            const tabs = Array.from(headerTl.querySelectorAll('[role="tab"]'));
            const idx = tabs.findIndex(
              (el) => String(el.getAttribute('aria-selected') || '').toLowerCase() === 'true'
            );
            const selHref = idx >= 0 ? String(tabs[idx].getAttribute('href') || '') : '';
            if (/\/about\/?$/i.test(selHref)) return null;
            if (idx === 1) commTab = 'latest';
            else if (idx === 2) commTab = 'media';
          }
        }
        return {
          kind: 'communities',
          pageKey: 'communities',
          communityId,
          communityTab: commTab,
          feedKey: `community:${communityId}:${commTab}:${uid}`,
          capabilities: { nativePagination: true, directPagination: false },
          accountUid: uid,
          handle: '',
        };
      }
      const commFeedMatch = pathname.match(/^\/(?:i|[A-Za-z0-9_]{1,20})\/communities(?:\/(explore))?\/?$/i);
      if (commFeedMatch) {
        const commTab = commFeedMatch[1] ? 'explore' : 'home';
        return {
          kind: 'communities',
          pageKey: 'communities',
          communityId: '',
          communityTab: commTab,
          feedKey: `communities:${commTab}:${uid}`,
          capabilities: { nativePagination: true, directPagination: false },
          accountUid: uid,
          handle: '',
        };
      }

      // 7. Notifications (/notifications/mentions — pure tweet timeline; exclude All & Verified)
      if (/^\/notifications\/mentions\/?$/i.test(pathname)) {
        return {
          kind: 'notifications',
          pageKey: 'notifications',
          feedKey: `notifications:mentions:${uid}`,
          capabilities: { nativePagination: true, directPagination: false },
          accountUid: uid,
          handle: '',
        };
      }

      // 8. Profile (/<handle> — posts, replies, reposts, highlights, articles, subs, media incl. live, likes; exclude affiliates)
      const r =
        preRoute ||
        (effLoc.isOverlay
          ? parseProfileRoute({ pathname, search })
          : parseProfileRoute());
      if (r && r.handle) {
        const sub = String(r.sub || '').toLowerCase();
        if (sub === 'affiliates') return null;
        const lowerHandle = r.handle.toLowerCase();
        if (sub === 'media') {
          const fp = String(r.filterParam || '').toLowerCase();
          const subFilter =
            fp === 'photo' ? 'photos' : fp === 'video' ? 'videos' : fp === 'live' ? 'live' : 'default';
          return {
            kind: 'profile_media',
            pageKey: 'profile',
            handle: r.handle,
            subFilter,
            feedKey: `profile_media:${lowerHandle}:${subFilter}:${uid}`,
            capabilities: { nativePagination: true, directPagination: true },
            accountUid: uid,
          };
        }
        if (sub === '' || sub === 'all') {
          return {
            kind: 'profile_posts',
            pageKey: 'profile',
            handle: r.handle,
            feedKey: `profile_posts:${lowerHandle}:${sub || 'posts'}:${uid}`,
            capabilities: { nativePagination: true, directPagination: true },
            accountUid: uid,
          };
        }
        if (sub === 'with_replies') {
          return {
            kind: 'profile_replies',
            pageKey: 'profile',
            handle: r.handle,
            feedKey: `profile_replies:${lowerHandle}:${uid}`,
            capabilities: { nativePagination: true, directPagination: true },
            accountUid: uid,
          };
        }
        if (sub === 'reposts' || sub === 'retweets') {
          return {
            kind: 'profile_reposts',
            pageKey: 'profile',
            handle: r.handle,
            feedKey: `profile_reposts:${lowerHandle}:${uid}`,
            capabilities: { nativePagination: true, directPagination: true },
            accountUid: uid,
          };
        }
        if (sub === 'highlights') {
          return {
            kind: 'profile_highlights',
            pageKey: 'profile',
            handle: r.handle,
            feedKey: `profile_highlights:${lowerHandle}:${uid}`,
            capabilities: { nativePagination: true, directPagination: true },
            accountUid: uid,
          };
        }
        if (sub === 'articles') {
          return {
            kind: 'profile_articles',
            pageKey: 'profile',
            handle: r.handle,
            feedKey: `profile_articles:${lowerHandle}:${uid}`,
            capabilities: { nativePagination: true, directPagination: true },
            accountUid: uid,
          };
        }
        if (sub === 'subs' || sub === 'superfollows') {
          return {
            kind: 'profile_subs',
            pageKey: 'profile',
            handle: r.handle,
            feedKey: `profile_subs:${lowerHandle}:${uid}`,
            capabilities: { nativePagination: true, directPagination: true },
            accountUid: uid,
          };
        }
        if (sub === 'likes') {
          return {
            kind: 'history_likes',
            pageKey: 'profile',
            handle: r.handle,
            feedKey: `profile_likes:${lowerHandle}:${uid}`,
            capabilities: { nativePagination: true, directPagination: true },
            accountUid: uid,
          };
        }
      }

      return null;
    };

    const recentCreatedTweetIds = new Map(); // tweetId -> createdAtMs
    const markRecentCreatedTweetId = (tid) => {
      const id = String(tid || '').trim();
      if (!/^\d+$/.test(id)) return;
      const now = Date.now();
      for (const [k, ts] of recentCreatedTweetIds.entries()) {
        if (now - ts > 30_000) recentCreatedTweetIds.delete(k);
      }
      recentCreatedTweetIds.set(id, now);
    };
    const isRecentCreatedTweetId = (tid) => {
      const id = String(tid || '').trim();
      if (!id) return false;
      const ts = recentCreatedTweetIds.get(id);
      if (!ts) return false;
      if (Date.now() - ts > 30_000) {
        recentCreatedTweetIds.delete(id);
        return false;
      }
      return true;
    };

    const buildSessionTweetMap = (sess) => {
      const twById = new Map();
      if (sess && Array.isArray(sess.tweets)) {
        for (let i = 0; i < sess.tweets.length; i++) {
          const tw = sess.tweets[i];
          if (tw && tw.id) twById.set(String(tw.id), tw);
        }
      }
      return twById;
    };

    const rebuildPrunedThreadEntry = (en, keptIds, twById = null) => {
      if (!en || !Array.isArray(keptIds) || keptIds.length === 0) return null;
      const normalizedIds = keptIds.map(String);
      const keptSet = new Set(normalizedIds);
      const focalId = normalizedIds[normalizedIds.length - 1];
      const prevMeta = Array.isArray(en.threadEntryMeta) ? en.threadEntryMeta : [];
      const metaById = new Map();
      for (let i = 0; i < prevMeta.length; i++) {
        const m = prevMeta[i];
        if (m && m.tweetId) metaById.set(String(m.tweetId), m);
      }
      const nextMeta = [];
      let nextMediaTweetId = '';
      for (let i = 0; i < normalizedIds.length; i++) {
        const id = normalizedIds[i];
        const existingMeta = metaById.get(id);
        nextMeta.push(
          existingMeta || {
            tweetId: id,
            nativeEntryId: `tweet-${id}`,
            retweetingTweetId: '',
            suggestionDetails: en.suggestionDetails || null,
            sortIndex: String(en.sortIndex || ''),
          }
        );
        if (!nextMediaTweetId && twById) {
          const tw = twById.get(id);
          if (tw && Array.isArray(tw.media) && tw.media.length > 0) nextMediaTweetId = id;
        }
      }
      if (!nextMediaTweetId) {
        const prevMediaId = String(en.mediaTweetId || '');
        nextMediaTweetId = prevMediaId && keptSet.has(prevMediaId) ? prevMediaId : focalId;
      }
      const nextRev = (Number(en.layoutRevision) || 0) + 1;
      const focalMeta = nextMeta[nextMeta.length - 1];
      const nextSuggestionDetails = focalMeta
        ? (focalMeta.suggestionDetails ?? null)
        : (en.suggestionDetails ?? null);
      if (normalizedIds.length === 1) {
        return {
          ...en,
          kind: 'tweet',
          tweetId: focalId,
          mediaTweetId: focalId,
          nativeEntryId: focalMeta?.nativeEntryId || `tweet-${focalId}`,
          retweetingTweetId: focalMeta?.retweetingTweetId || '',
          suggestionDetails: nextSuggestionDetails,
          threadTweetIds: undefined,
          threadEntryMeta: undefined,
          layoutRevision: nextRev,
        };
      }
      return {
        ...en,
        kind: 'thread',
        tweetId: focalId,
        mediaTweetId: nextMediaTweetId,
        nativeEntryId: focalMeta?.nativeEntryId || `tweet-${focalId}`,
        retweetingTweetId: focalMeta?.retweetingTweetId || '',
        suggestionDetails: nextSuggestionDetails,
        threadTweetIds: normalizedIds,
        threadEntryMeta: nextMeta,
        layoutRevision: nextRev,
      };
    };

    const removeEntryIdsFromSession = (sess, entryIdSet, { releaseSeenIds = false } = {}) => {
      if (!sess || !Array.isArray(sess.entries) || !entryIdSet || entryIdSet.size === 0) return false;
      const matchesWholeEntry = (en) => {
        if (!en) return false;
        const modId = String(en.moduleId || '');
        if (en.kind === 'thread') {
          return Boolean(modId && entryIdSet.has(modId));
        }
        const nEid = String(en.nativeEntryId || '');
        const fallbackEid = en.tweetId ? `tweet-${en.tweetId}` : '';
        const rtEid = en.retweetingTweetId ? `tweet-${en.retweetingTweetId}` : '';
        return Boolean(
          (nEid && entryIdSet.has(nEid)) ||
            (modId && entryIdSet.has(modId)) ||
            (fallbackEid && entryIdSet.has(fallbackEid)) ||
            (rtEid && entryIdSet.has(rtEid))
        );
      };
      const isThreadMemberRemoved = (en, tid) => {
        const id = String(tid || '');
        if (!id) return false;
        if (entryIdSet.has(`tweet-${id}`)) return true;
        if (Array.isArray(en.threadEntryMeta)) {
          for (let mi = 0; mi < en.threadEntryMeta.length; mi++) {
            const m = en.threadEntryMeta[mi];
            if (!m || String(m.tweetId) !== id) continue;
            if (m.nativeEntryId && entryIdSet.has(String(m.nativeEntryId))) return true;
            if (m.retweetingTweetId && entryIdSet.has(`tweet-${m.retweetingTweetId}`)) return true;
          }
        }
        return false;
      };
      let removed = false;
      const releasedIds = releaseSeenIds ? [] : null;
      const twById = buildSessionTweetMap(sess);
      const nextEntries = [];
      for (let i = 0; i < sess.entries.length; i++) {
        const en = sess.entries[i];
        if (!en) continue;
        if (matchesWholeEntry(en)) {
          removed = true;
          if (releasedIds) {
            if (Array.isArray(en.threadTweetIds)) {
              for (const id of en.threadTweetIds) releasedIds.push(String(id));
            } else if (en.tweetId) {
              releasedIds.push(String(en.tweetId));
            }
          }
          continue;
        }
        if (en.kind === 'thread' && Array.isArray(en.threadTweetIds) && en.threadTweetIds.length > 0) {
          const keptIds = en.threadTweetIds.filter((id) => !isThreadMemberRemoved(en, id));
          if (keptIds.length !== en.threadTweetIds.length) {
            removed = true;
            if (releasedIds) {
              const keptSet = new Set(keptIds.map(String));
              for (const id of en.threadTweetIds) {
                if (!keptSet.has(String(id))) releasedIds.push(String(id));
              }
            }
            if (keptIds.length > 0) {
              const rebuilt = rebuildPrunedThreadEntry(en, keptIds, twById);
              if (rebuilt) nextEntries.push(rebuilt);
            }
            continue;
          }
        }
        nextEntries.push(en);
      }
      let pendingChanged = false;
      if (Array.isArray(sess.pendingTopItems) && sess.pendingTopItems.length > 0) {
        const nextPending = [];
        for (let i = 0; i < sess.pendingTopItems.length; i++) {
          const norm = sess.pendingTopItems[i];
          const en = norm && norm.entry;
          if (!en) {
            nextPending.push(norm);
            continue;
          }
          if (matchesWholeEntry(en)) {
            pendingChanged = true;
            continue;
          }
          if (en.kind === 'thread' && Array.isArray(en.threadTweetIds) && en.threadTweetIds.length > 0) {
            const keptIds = en.threadTweetIds.filter((id) => !isThreadMemberRemoved(en, id));
            if (keptIds.length !== en.threadTweetIds.length) {
              pendingChanged = true;
              if (keptIds.length > 0) {
                const normTwById = new Map();
                const twArr = Array.isArray(norm.extraTweets) && norm.extraTweets.length > 0 ? norm.extraTweets : norm.tweet ? [norm.tweet] : [];
                for (const tw of twArr) if (tw && tw.id) normTwById.set(String(tw.id), tw);
                const rebuilt = rebuildPrunedThreadEntry(en, keptIds, normTwById);
                if (rebuilt) {
                  const keptSet = new Set(keptIds.map(String));
                  const focalTw = normTwById.get(String(rebuilt.tweetId)) || norm.tweet;
                  const keptExtra = twArr.filter((tw) => tw && keptSet.has(String(tw.id)));
                  nextPending.push({ ...norm, entry: rebuilt, tweet: focalTw, extraTweets: keptExtra.length > 1 ? keptExtra : undefined });
                }
              }
              continue;
            }
          }
          nextPending.push(norm);
        }
        if (pendingChanged) {
          sess.pendingTopItems = nextPending;
          const boundedIds = new Set();
          for (const norm of sess.pendingTopItems) {
            for (const id of collectNormTweetIds(norm)) boundedIds.add(id);
          }
          sess.pendingTopSeenIds = boundedIds;
        }
      }
      if (!removed && !pendingChanged) return false;
      if (removed) {
        sess.entries = nextEntries;
        if (sess.entryByKey instanceof Map) {
          sess.entryByKey.clear();
          for (let i = 0; i < nextEntries.length; i++) {
            if (nextEntries[i] && nextEntries[i].key) sess.entryByKey.set(nextEntries[i].key, nextEntries[i]);
          }
        }
        if (releasedIds && releasedIds.length > 0 && sess.seenIds instanceof Set) {
          for (let ri = 0; ri < releasedIds.length; ri++) {
            sess.seenIds.delete(releasedIds[ri]);
          }
        }
        sess.orderVersion = (sess.orderVersion || 0) + 1;
      }
      sess.updatedAt = Date.now();
      return removed;
    };

    const syncConfirmedPollAcrossSessions = ({ accountUid, tweetId, cardUri = '', selectedChoiceIndex = 0, isFinal = false, counts = null } = {}) => {
      const uid = String(accountUid || '').trim();
      const tid = String(tweetId || '').trim();
      if (!tid) return;
      const patchPollObj = (p) => {
        if (!p || !Array.isArray(p.choices)) return;
        if (cardUri && p.cardUri && String(p.cardUri) !== String(cardUri)) return;
        if (counts instanceof Map) {
          for (let i = 0; i < p.choices.length; i++) {
            const ch = p.choices[i];
            if (counts.has(ch.index)) {
              ch.count = Math.max(Number(ch.count) || 0, Number(counts.get(ch.index)) || 0);
            }
          }
        }
        if (selectedChoiceIndex > 0) p.selectedChoiceIndex = selectedChoiceIndex;
        if (isFinal) p.isFinal = true;
      };
      const patchTweet = (tw) => {
        if (!tw) return;
        if (String(tw.id || '') === tid && tw.poll) patchPollObj(tw.poll);
        if (tw.quoted && String(tw.quoted.id || '') === tid && tw.quoted.poll) patchPollObj(tw.quoted.poll);
      };
      for (const sess of timelineSessions.values()) {
        if (!sess || (uid && sess.accountUid && sess.accountUid !== uid)) continue;
        if (Array.isArray(sess.tweets)) {
          for (let i = 0; i < sess.tweets.length; i++) patchTweet(sess.tweets[i]);
        }
        if (Array.isArray(sess.pendingTopItems)) {
          for (let i = 0; i < sess.pendingTopItems.length; i++) {
            const norm = sess.pendingTopItems[i];
            if (!norm) continue;
            if (norm.tweet) patchTweet(norm.tweet);
            if (Array.isArray(norm.extraTweets)) {
              for (let k = 0; k < norm.extraTweets.length; k++) patchTweet(norm.extraTweets[k]);
            }
          }
        }
      }
    };

    const actions = createMasonryActions({
      store,
      onPollConfirmed: syncConfirmedPollAcrossSessions,
      onBeforeOverlay: () => media.pauseAll(),
      getSpaContext: () => {
        if (activeMode === 'likes' && activeLikesCtx) {
          return {
            tablist: activeLikesCtx.tablist,
            anchorLink: activeLikesCtx.anchorLink,
            handle: activeLikesCtx.route ? activeLikesCtx.route.handle : '',
          };
        }
        if (activeMode === 'timeline' && activeTimelineCtx) {
          return {
            tablist: activeTimelineCtx.tablist,
            anchorLink: activeTimelineCtx.anchorLink,
            handle: activeTimelineCtx.route ? activeTimelineCtx.route.handle || '' : '',
          };
        }
        return null;
      },
      getActionContext: (tweetId) => {
        const accountUid = String(getLoggedInUserId() || '');
        if (activeMode === 'timeline' && activeTimelineCtx) {
          return {
            mode: 'timeline',
            accountUid,
            feedKey: activeTimelineCtx.feedKey || '',
            tweetId: String(tweetId || ''),
          };
        }
        if (activeMode === 'likes' && activeLikesCtx) {
          const handle = activeLikesCtx.route ? activeLikesCtx.route.handle : '';
          return {
            mode: 'likes',
            accountUid,
            feedKey: `likes:${handle}:${accountUid}`,
            tweetId: String(tweetId || ''),
          };
        }
        return { mode: '', accountUid, feedKey: '', tweetId: String(tweetId || '') };
      },
      onDismissTweet: (rawArg) => {
        const ctx =
          rawArg && typeof rawArg === 'object'
            ? rawArg
            : { tweetId: String(rawArg || ''), actionKind: 'feedback', feedKey: '', accountUid: '' };
        const tid = String(ctx.tweetId || '');
        if (!tid) return null;
        const actionKind =
          ctx.actionKind === 'delete'
            ? 'delete'
            : ctx.actionKind === 'mute'
              ? 'mute'
              : ctx.actionKind === 'unmute'
                ? 'unmute'
                : 'feedback';
        const targetFeedKey =
          String(ctx.feedKey || '') ||
          (activeMode === 'timeline' && activeTimelineCtx ? activeTimelineCtx.feedKey : '');
        const accountUid = String(ctx.accountUid || getLoggedInUserId() || '');
        if (
          typeof ctx.accountGen === 'number' &&
          typeof state !== 'undefined' &&
          state &&
          typeof state.accountSwitchGeneration === 'number' &&
          ctx.accountGen !== state.accountSwitchGeneration
        ) {
          return null;
        }
        if (accountUid && getLoggedInUserId() && accountUid !== String(getLoggedInUserId())) return null;

        if (actionKind === 'unmute') {
          const unmutedAuthorId = String(ctx.authorId || '').trim();
          if (accountUid && unmutedAuthorId) unmarkAuthorMuted(accountUid, unmutedAuthorId);
          return null;
        }

        if (actionKind === 'mute') {
          const mutedAuthorId = String(ctx.authorId || '').trim();
          const mutedHandle = String(ctx.authorHandle || '').trim().toLowerCase();
          if (!mutedAuthorId) return null;
          markAuthorMuted(accountUid, mutedAuthorId);
          for (const sess of timelineSessions.values()) {
            if (!sess || !Array.isArray(sess.entries)) continue;
            if (accountUid && sess.accountUid && sess.accountUid !== accountUid) continue;
            // Leave the muted user's own profile page intact (matches native X behavior)
            if (
              sess.routeKind &&
              sess.routeKind.startsWith('profile_') &&
              mutedHandle &&
              sess.feedKey.toLowerCase().includes(`:${mutedHandle}:`)
            ) {
              continue;
            }
            const twById = buildSessionTweetMap(sess);
            let changed = false;
            const nextEntries = [];
            for (let i = 0; i < sess.entries.length; i++) {
              const en = sess.entries[i];
              if (!en) continue;
              if (en.kind === 'thread' && Array.isArray(en.threadTweetIds) && en.threadTweetIds.length > 0) {
                const keptIds = en.threadTweetIds.filter((id) => {
                  const sub = twById.get(String(id));
                  return !sub || String(sub.authorId || '') !== mutedAuthorId;
                });
                if (keptIds.length !== en.threadTweetIds.length) {
                  changed = true;
                  if (keptIds.length > 0) {
                    const rebuilt = rebuildPrunedThreadEntry(en, keptIds, twById);
                    if (rebuilt) nextEntries.push(rebuilt);
                  }
                  continue;
                }
                nextEntries.push(en);
                continue;
              }
              const tw = en.tweetId ? twById.get(String(en.tweetId)) : null;
              if (tw && String(tw.authorId || '') === mutedAuthorId) {
                changed = true;
                continue;
              }
              nextEntries.push(en);
            }
            if (Array.isArray(sess.pendingTopItems) && sess.pendingTopItems.length > 0) {
              const nextPending = [];
              let pendingChanged = false;
              for (let pi = 0; pi < sess.pendingTopItems.length; pi++) {
                const norm = sess.pendingTopItems[pi];
                const en = norm && norm.entry;
                if (en && en.kind === 'thread' && Array.isArray(en.threadTweetIds) && en.threadTweetIds.length > 0) {
                  const normTwMap = new Map();
                  const twArr = Array.isArray(norm.extraTweets) && norm.extraTweets.length > 0 ? norm.extraTweets : norm.tweet ? [norm.tweet] : [];
                  for (const sub of twArr) if (sub && sub.id) normTwMap.set(String(sub.id), sub);
                  const keptIds = en.threadTweetIds.filter((id) => {
                    const sub = normTwMap.get(String(id));
                    return !sub || String(sub.authorId || '') !== mutedAuthorId;
                  });
                  if (keptIds.length !== en.threadTweetIds.length) {
                    pendingChanged = true;
                    if (keptIds.length > 0) {
                      const rebuilt = rebuildPrunedThreadEntry(en, keptIds, normTwMap);
                      if (rebuilt) {
                        const keptSet = new Set(keptIds.map(String));
                        const focalTw = normTwMap.get(String(rebuilt.tweetId)) || norm.tweet;
                        const keptExtra = twArr.filter((sub) => sub && keptSet.has(String(sub.id)));
                        nextPending.push({ ...norm, entry: rebuilt, tweet: focalTw, extraTweets: keptExtra.length > 1 ? keptExtra : undefined });
                      }
                    }
                    continue;
                  }
                  nextPending.push(norm);
                  continue;
                }
                if (norm?.tweet && String(norm.tweet.authorId || '') === mutedAuthorId) {
                  pendingChanged = true;
                  continue;
                }
                nextPending.push(norm);
              }
              if (pendingChanged) {
                sess.pendingTopItems = nextPending;
                const boundedIds = new Set();
                for (const norm of sess.pendingTopItems) {
                  for (const id of collectNormTweetIds(norm)) boundedIds.add(id);
                }
                sess.pendingTopSeenIds = boundedIds;
                changed = true;
              }
            }
            if (changed) {
              sess.entries = nextEntries;
              if (sess.entryByKey instanceof Map) {
                sess.entryByKey.clear();
                for (let ei = 0; ei < nextEntries.length; ei++) {
                  if (nextEntries[ei] && nextEntries[ei].key) sess.entryByKey.set(nextEntries[ei].key, nextEntries[ei]);
                }
              }
              sess.orderVersion = (sess.orderVersion || 0) + 1;
              if (activeMode === 'timeline' && activeTimelineCtx && activeTimelineCtx.feedKey === sess.feedKey) {
                pushTimelineSessionToStore(sess, { forceReplace: true });
                syncNewPostsNotice(sess);
              }
            }
          }
          return null;
        }

        markTweetDismissed(targetFeedKey, tid, actionKind);

        const removeFromSession = (sess) => {
          if (!sess || !Array.isArray(sess.entries)) return null;
          const twById = buildSessionTweetMap(sess);
          let snap = null;
          const nextEntries = [];
          for (let i = 0; i < sess.entries.length; i++) {
            const en = sess.entries[i];
            if (!en) continue;
            if (en.kind === 'thread' && Array.isArray(en.threadTweetIds) && en.threadTweetIds.includes(tid)) {
              const keptIds = en.threadTweetIds.filter((id) => String(id) !== tid);
              if (!snap) snap = { feedKey: sess.feedKey, entry: en, index: i, tweetId: tid, accountUid };
              if (keptIds.length === 0) continue;
              const rebuilt = rebuildPrunedThreadEntry(en, keptIds, twById);
              if (rebuilt) nextEntries.push(rebuilt);
              continue;
            }
            if (String(en.tweetId || '') === tid) {
              if (!snap) snap = { feedKey: sess.feedKey, entry: en, index: i, tweetId: tid, accountUid };
              continue;
            }
            nextEntries.push(en);
          }
          if (Array.isArray(sess.pendingTopItems) && sess.pendingTopItems.length > 0) {
            const nextPending = [];
            for (let i = 0; i < sess.pendingTopItems.length; i++) {
              const filtered = filterNormForDismissals(sess.feedKey, sess.pendingTopItems[i]);
              if (filtered) nextPending.push(filtered);
            }
            sess.pendingTopItems = nextPending;
            const boundedIds = new Set();
            for (const norm of sess.pendingTopItems) {
              for (const id of collectNormTweetIds(norm)) boundedIds.add(id);
            }
            sess.pendingTopSeenIds = boundedIds;
          }
          if (snap) {
            sess.entries = nextEntries;
            if (sess.entryByKey instanceof Map) {
              sess.entryByKey.clear();
              for (let ei = 0; ei < nextEntries.length; ei++) {
                if (nextEntries[ei] && nextEntries[ei].key) sess.entryByKey.set(nextEntries[ei].key, nextEntries[ei]);
              }
            }
            sess.orderVersion = (sess.orderVersion || 0) + 1;
            if (sess.entries.length === 0) {
              sess.emptyAfterDismiss = true;
              sess.dismissAutoPageTries = 0;
            }
            if (activeMode === 'timeline' && activeTimelineCtx && activeTimelineCtx.feedKey === sess.feedKey) {
              pushTimelineSessionToStore(sess, { forceReplace: true });
              syncNewPostsNotice(sess);
              if (sess.entries.length === 0 && !sess.reachedEnd && sess.dismissAutoPageTries < 2) {
                sess.dismissAutoPageTries++;
                setTimeout(() => requestTimelineNextPage({ fromUserClick: false }), 120);
              }
            }
          }
          return snap;
        };

        let undoSnap = null;
        if (actionKind === 'delete') {
          for (const sess of timelineSessions.values()) {
            if (accountUid && sess.accountUid && sess.accountUid !== accountUid) continue;
            const s = removeFromSession(sess);
            if (s && !undoSnap) undoSnap = s;
          }
        } else if (targetFeedKey && timelineSessions.has(targetFeedKey)) {
          undoSnap = removeFromSession(timelineSessions.get(targetFeedKey));
        } else if (!ctx.mode && activeMode === 'timeline' && activeTimelineCtx) {
          undoSnap = removeFromSession(timelineSessions.get(activeTimelineCtx.feedKey));
        }

        const shouldUpdateInlineLikes =
          actionKind === 'delete' ||
          ctx.mode === 'likes' ||
          (!ctx.mode && !ctx.feedKey && activeMode === 'likes');
        if (shouldUpdateInlineLikes && Array.isArray(state.inlineLikes.items)) {
          const before = state.inlineLikes.items.length;
          state.inlineLikes.items = state.inlineLikes.items.filter(
            (it) => it && String(it.tweetId || '') !== tid
          );
          if (state.inlineLikes.items.length !== before) {
            state.inlineLikes.itemsById?.delete(tid);
            if (activeMode === 'likes' && activeLikesCtx) {
              syncLikes(activeLikesCtx);
            }
          }
        }
        return actionKind === 'delete' ? null : undoSnap;
      },
      onUndoDismissTweet: (snap) => {
        if (!snap || !snap.feedKey || !snap.entry || !snap.tweetId) return;
        const liveUid = String(getLoggedInUserId() || '');
        if (snap.accountUid && liveUid && snap.accountUid !== liveUid) return;
        if (deletedTweetIds.has(String(snap.tweetId))) return;
        unmarkTweetDismissed(snap.feedKey, snap.tweetId);
        const sess = timelineSessions.get(snap.feedKey);
        if (!sess || !Array.isArray(sess.entries)) return;
        const existingIdx = sess.entries.findIndex((en) => en && en.key === snap.entry.key);
        let restoredEntry = snap.entry;
        if (existingIdx !== -1) {
          restoredEntry = mergeEntryRecords(sess.entries[existingIdx], snap.entry);
          sess.entries[existingIdx] = restoredEntry;
        } else {
          const insertAt = Math.max(0, Math.min(Number(snap.index) || 0, sess.entries.length));
          sess.entries.splice(insertAt, 0, restoredEntry);
        }
        if (sess.entryByKey instanceof Map && restoredEntry.key) {
          sess.entryByKey.set(restoredEntry.key, restoredEntry);
        }
        sess.emptyAfterDismiss = false;
        sess.orderVersion = (sess.orderVersion || 0) + 1;
        if (activeMode === 'timeline' && activeTimelineCtx && activeTimelineCtx.feedKey === sess.feedKey) {
          pushTimelineSessionToStore(sess, { forceReplace: true });
          syncNewPostsNotice(sess);
        }
      },
    });

    const pushTimelineSessionToStore = (sess, { forceReplace = false } = {}) => {
      if (!sess || timelineSessions.get(sess.feedKey) !== sess || activeTimelineCtx?.feedKey !== sess.feedKey) return;
      store.syncSession(sess, forceReplace);
    };

    const collectNormTweetIds = (norm) => {
      if (!norm) return [];
      const ids = [];
      if (norm.entry && Array.isArray(norm.entry.threadTweetIds) && norm.entry.threadTweetIds.length > 0) {
        for (let i = 0; i < norm.entry.threadTweetIds.length; i++) {
          ids.push(String(norm.entry.threadTweetIds[i]));
        }
      } else if (norm.tweet && norm.tweet.id) {
        ids.push(String(norm.tweet.id));
      }
      return ids;
    };

    const appendNormTweetsAndViewers = (sess, norm) => {
      const twList =
        Array.isArray(norm.extraTweets) && norm.extraTweets.length > 0
          ? norm.extraTweets
          : norm.tweet
            ? [norm.tweet]
            : [];
      const vwList =
        Array.isArray(norm.extraViewers) && norm.extraViewers.length > 0
          ? norm.extraViewers
          : norm.viewer
            ? [norm.viewer]
            : [];
      sess.tweets.push(...twList);
      sess.viewers.push(...vwList);
    };

    const ensureSessionEntryMap = (sess) => {
      if (!(sess.entryByKey instanceof Map)) {
        sess.entryByKey = new Map();
        for (let i = 0; i < sess.entries.length; i++) {
          const en = sess.entries[i];
          if (en && en.key) sess.entryByKey.set(en.key, en);
        }
      }
      return sess.entryByKey;
    };

    const compareNumericIdAsc = (a, b) => {
      const sa = String(a || '').trim();
      const sb = String(b || '').trim();
      if (/^\d+$/.test(sa) && /^\d+$/.test(sb)) {
        if (sa.length !== sb.length) return sa.length < sb.length ? -1 : 1;
        if (sa === sb) return 0;
        return sa < sb ? -1 : 1;
      }
      return 0;
    };

    const mergeEntryRecords = (prevEntry, incomingEntry) => {
      if (!prevEntry) return incomingEntry;
      if (!incomingEntry) return prevEntry;
      const prevIds =
        prevEntry.kind === 'thread' && Array.isArray(prevEntry.threadTweetIds) && prevEntry.threadTweetIds.length > 0
          ? prevEntry.threadTweetIds.map(String)
          : prevEntry.tweetId
            ? [String(prevEntry.tweetId)]
            : [];
      const incIds =
        incomingEntry.kind === 'thread' && Array.isArray(incomingEntry.threadTweetIds) && incomingEntry.threadTweetIds.length > 0
          ? incomingEntry.threadTweetIds.map(String)
          : incomingEntry.tweetId
            ? [String(incomingEntry.tweetId)]
            : [];
      const isThreadResult =
        prevEntry.kind === 'thread' || incomingEntry.kind === 'thread' || new Set([...prevIds, ...incIds]).size > 1;
      let mergedEntry;
      if (isThreadResult && prevIds.length > 0 && incIds.length > 0) {
        const prevFocal = prevIds[prevIds.length - 1];
        const incFocal = incIds[incIds.length - 1];
        const cmp = compareNumericIdAsc(prevFocal, incFocal);
        // Determine which fragment is the newer tail vs older prefix (handles both same-batch tail and reverse-ordered top polls)
        const incomingIsNewer = cmp <= 0;
        const newerEntry = incomingIsNewer ? incomingEntry : prevEntry;
        const olderEntry = incomingIsNewer ? prevEntry : incomingEntry;
        const newerIds = incomingIsNewer ? incIds : prevIds;
        const olderIds = incomingIsNewer ? prevIds : incIds;
        const newerSet = new Set(newerIds);
        const missingOlder = olderIds.filter((tid) => !newerSet.has(tid));
        let combinedIds;
        if (missingOlder.length === 0) {
          combinedIds = newerIds;
        } else {
          const allNumeric = [...missingOlder, ...newerIds].every((id) => /^\d+$/.test(id));
          if (allNumeric) {
            combinedIds = Array.from(new Set([...olderIds, ...newerIds])).sort(compareNumericIdAsc);
          } else {
            combinedIds = [...missingOlder, ...newerIds];
          }
        }
        const metaById = new Map();
        const collectMetaFrom = (en, idsList) => {
          if (!en) return;
          if (Array.isArray(en.threadEntryMeta) && en.threadEntryMeta.length > 0) {
            for (let mi = 0; mi < en.threadEntryMeta.length; mi++) {
              const m = en.threadEntryMeta[mi];
              if (m && m.tweetId) metaById.set(String(m.tweetId), m);
            }
          } else if (idsList.length === 1 && idsList[0]) {
            const id0 = String(idsList[0]);
            metaById.set(id0, {
              tweetId: id0,
              nativeEntryId: String(en.nativeEntryId || `tweet-${id0}`),
              retweetingTweetId: String(en.retweetingTweetId || ''),
              suggestionDetails: en.suggestionDetails || null,
              sortIndex: String(en.sortIndex || ''),
            });
          }
        };
        collectMetaFrom(olderEntry, olderIds);
        collectMetaFrom(newerEntry, newerIds);
        const combinedMeta = combinedIds.map(
          (id) =>
            metaById.get(id) || {
              tweetId: id,
              nativeEntryId: `tweet-${id}`,
              retweetingTweetId: '',
              suggestionDetails: newerEntry.suggestionDetails || null,
              sortIndex: String(newerEntry.sortIndex || ''),
            }
        );
        const combinedSet = new Set(combinedIds);
        const focalId = combinedIds[combinedIds.length - 1] || newerEntry.tweetId;
        const resolvedMediaId =
          (newerEntry.mediaTweetId && combinedSet.has(String(newerEntry.mediaTweetId)) && String(newerEntry.mediaTweetId)) ||
          (prevEntry.mediaTweetId && combinedSet.has(String(prevEntry.mediaTweetId)) && String(prevEntry.mediaTweetId)) ||
          focalId;
        mergedEntry = {
          ...newerEntry,
          kind: combinedIds.length > 1 ? 'thread' : 'tweet',
          tweetId: focalId,
          mediaTweetId: resolvedMediaId,
          threadTweetIds: combinedIds.length > 1 ? combinedIds : undefined,
          threadEntryMeta: combinedIds.length > 1 ? combinedMeta : undefined,
        };
      } else {
        mergedEntry = incomingEntry;
      }
      return {
        ...mergedEntry,
        pinned: Boolean(prevEntry.pinned || mergedEntry.pinned),
        layoutRevision:
          Math.max(Number(prevEntry.layoutRevision) || 0, Number(incomingEntry.layoutRevision) || 0) + 1,
      };
    };

    const mergeExistingSessionEntry = (sess, norm) => {
      if (!sess || !norm || !norm.entry || !norm.entry.key) return false;
      const entryMap = ensureSessionEntryMap(sess);
      const prevEntry = entryMap.get(norm.entry.key);
      if (!prevEntry) return false;
      const existingIdx = sess.entries.indexOf(prevEntry);
      if (existingIdx === -1) {
        entryMap.delete(norm.entry.key);
        return false;
      }
      const mergedEntry = mergeEntryRecords(prevEntry, norm.entry);
      sess.entries[existingIdx] = mergedEntry;
      entryMap.set(mergedEntry.key, mergedEntry);
      appendNormTweetsAndViewers(sess, norm);
      sess.orderVersion = (sess.orderVersion || 0) + 1;
      return true;
    };

    const insertBatch = (sess, batch) => {
      const entryMap = ensureSessionEntryMap(sess);
      let at = 0;
      while (sess.entries[at]?.pinned) at++;
      const entriesToInsert = [];
      const pendingByKey = new Map(); // entry.key -> index in entriesToInsert
      for (let i = 0; i < batch.length; i++) {
        const norm = batch[i];
        if (!norm || !norm.entry) continue;
        const key = norm.entry.key;
        if (key && pendingByKey.has(key)) {
          const pIdx = pendingByKey.get(key);
          entriesToInsert[pIdx] = mergeEntryRecords(entriesToInsert[pIdx], norm.entry);
          appendNormTweetsAndViewers(sess, norm);
          continue;
        }
        if (key && entryMap.has(key) && mergeExistingSessionEntry(sess, norm)) {
          continue;
        }
        entriesToInsert.push(norm.entry);
        if (key) pendingByKey.set(key, entriesToInsert.length - 1);
        appendNormTweetsAndViewers(sess, norm);
      }
      if (entriesToInsert.length > 0) {
        sess.entries.splice(at, 0, ...entriesToInsert);
        for (let j = 0; j < entriesToInsert.length; j++) {
          const en = entriesToInsert[j];
          if (en && en.key) entryMap.set(en.key, en);
        }
        sess.orderVersion = (sess.orderVersion || 0) + 1;
      }
    };

    const collectNewPostAvatars = (sess) => {
      if (sess.relayId && sess.pendingAlertAvatars.length > 0) return sess.pendingAlertAvatars;
      const urls = [];
      for (const { tweet } of sess.pendingTopItems) {
        if (tweet?.avatar && !urls.includes(tweet.avatar)) urls.push(tweet.avatar);
        if (urls.length === 3) break;
      }
      return urls.length > 0 ? urls : sess.pendingAlertAvatars;
    };

    const syncNewPostsNotice = (sess) => {
      if (!view.isMounted()) return;
      if (!sess || activeMode !== 'timeline' || !activeTimelineCtx || activeTimelineCtx.feedKey !== sess.feedKey) {
        view.setNewPostsNotice({ count: 0, showGeneric: false, refreshing: false, avatars: [] });
        return;
      }
      const count = Array.isArray(sess.pendingTopItems) ? sess.pendingTopItems.length : 0;
      const showGeneric = Boolean(sess.hasNewAlert && count === 0);
      view.setNewPostsNotice({
        count,
        showGeneric,
        refreshing: sess.homeRefresh === 'loading',
        avatars: collectNewPostAvatars(sess),
        onApply: () => applyPendingTopItems(sess),
      });
    };

    const extractRelayAuthorAvatars = (source, resListRef) => {
      const out = [];
      const refs = Array.isArray(resListRef?.__refs) ? resListRef.__refs : [];
      for (let i = 0; i < refs.length && out.length < 3; i++) {
        const resRec = source.get(refs[i]);
        const uRec = resRec?.result?.__ref ? source.get(resRec.result.__ref) : null;
        if (!uRec) continue;
        const avRec = uRec.avatar?.__ref ? source.get(uRec.avatar.__ref) : null;
        const legRec = uRec.legacy?.__ref ? source.get(uRec.legacy.__ref) : null;
        const url = String(avRec?.image_url || legRec?.profile_image_url_https || '');
        if (url && !out.includes(url)) out.push(url);
      }
      return out;
    };

    const syncRelayHeldEntries = (sess, adapter) => {
      if (!sess || !adapter || !adapter.record) return false;
      if (sess.routeKind !== 'home') return false;
      const heldRefs = Array.isArray(adapter.record.held_entries?.__refs)
        ? adapter.record.held_entries.__refs
        : [];
      const hasAlert = Boolean(adapter.record.alert);
      let relayAvatars = heldRefs.length > 0
        ? extractRelayAuthorAvatars(adapter.source, adapter.record.held_entries_authors_results)
        : [];
      if (relayAvatars.length === 0 && adapter.record.alert?.__ref) {
        const alertRec = adapter.source.get(adapter.record.alert.__ref);
        relayAvatars = extractRelayAuthorAvatars(adapter.source, alertRec?.users_results);
      }
      const previousAvatars = sess.pendingAlertAvatars;
      const avatarsChanged = relayAvatars.length !== previousAvatars.length ||
        relayAvatars.some((url, i) => url !== previousAvatars[i]);
      sess.pendingAlertAvatars = relayAvatars;

      // Author records can update independently of the held post refs.
      const sig = JSON.stringify([hasAlert, heldRefs]);
      if (sess.relayHeldSig === sig) {
        if (avatarsChanged) syncNewPostsNotice(sess);
        return avatarsChanged;
      }
      sess.relayHeldSig = sig;

      if (heldRefs.length > 0) {
        try {
          const rawEntries = readRelayEntries(adapter.source, heldRefs).filter((e) => e && e.is_dismissed !== true);
          const feedbackActions = buildRelayFeedbackActions(adapter.source, adapter.record);
          const parsed = parseMasonryTimelinePayload(
            {
              data: {
                home: {
                  home_timeline_urt: {
                    instructions: [{ entries: rawEntries }],
                    responseObjects: feedbackActions.length > 0 ? { feedbackActions } : undefined,
                  },
                },
              },
            },
            `tl:${sess.feedKey}`
          );
          const fresh = [];
          const freshIds = new Set();
          if (parsed && Array.isArray(parsed.items)) {
            for (let i = 0; i < parsed.items.length; i++) {
              const norm = filterNormForDismissals(sess.feedKey, parsed.items[i]);
              if (!norm) continue;
              const ids = collectNormTweetIds(norm);
              if (ids.length === 0) continue;
              if (ids.every((id) => sess.seenIds.has(id) || freshIds.has(id))) continue;
              for (let k = 0; k < ids.length; k++) freshIds.add(ids[k]);
              fresh.push(norm);
            }
          }
          // Merge held entries with any already-captured top items instead of clobbering them
          const merged = [...fresh];
          for (const existing of sess.pendingTopItems || []) {
            const norm = filterNormForDismissals(sess.feedKey, existing);
            if (!norm) continue;
            const ids = collectNormTweetIds(norm);
            if (ids.length === 0 || ids.every((id) => sess.seenIds.has(id) || freshIds.has(id))) continue;
            for (let k = 0; k < ids.length; k++) freshIds.add(ids[k]);
            merged.push(norm);
          }
          sess.pendingTopItems = merged.slice(0, 200);
          const boundedIds = new Set();
          for (const norm of sess.pendingTopItems) {
            for (const id of collectNormTweetIds(norm)) boundedIds.add(id);
          }
          sess.pendingTopSeenIds = boundedIds;
          sess.hasNewAlert = hasAlert || sess.pendingTopItems.length === 0;
        } catch (_) {
          sess.hasNewAlert = true;
        }
      } else {
        sess.hasNewAlert = hasAlert;
      }
      syncNewPostsNotice(sess);
      return true;
    };

    const pollActiveRelayHomeIfStale = ({ allowNetwork = false } = {}) => {
      if (activeMode !== 'timeline' || !activeTimelineCtx) return;
      if (activeTimelineCtx.route?.kind !== 'home') return;
      const sess = timelineSessions.get(activeTimelineCtx.feedKey);
      if (!sess || !sess.relayId || !activeTimelineCtx.nativeSec?.isConnected) return;
      const adapter = relayTimelineFor(activeTimelineCtx.nativeSec);
      if (!adapter || adapter.id !== sess.relayId) return;
      syncRelayHeldEntries(sess, adapter);
      if (!allowNetwork || document.hidden || sess.loading || sess.homeRefresh === 'loading') return;
      if (getTimelineCooldownUntil(sess.accountUid) > Date.now()) return;
      const ctrl = adapter.controller;
      if (!ctrl || typeof ctrl.fetchInitialOrTop !== 'function') return;
      if (ctrl.isTopLoading || ctrl.isBottomLoading || ctrl.isRefreshing) return;
      const lastTopMs = Number(adapter.record.last_top_fetch_timestamp_ms) || 0;
      const lastPollMs = Math.max(lastTopMs, sess.lastRelayPollAt || 0);
      if (Date.now() - lastPollMs < 60_000) return;
      sess.lastRelayPollAt = Date.now();
      try {
        const res = ctrl.fetchInitialOrTop({ polling: true });
        if (res && typeof res.then === 'function') {
          res.then(
            () => setTimeout(() => pollActiveRelayHomeIfStale({ allowNetwork: false }), 150),
            () => {}
          );
        }
      } catch (_) {}
    };

    const attachRelayHomeWatcher = () => {
      if (relayHomeWatchTimer) return;
      relayHomeWatchTimer = setInterval(() => {
        if (activeMode !== 'timeline' || activeTimelineCtx?.route?.kind !== 'home') {
          detachRelayHomeWatcher();
          return;
        }
        pollActiveRelayHomeIfStale({ allowNetwork: true });
      }, 5000);
      relayHomeVisHandler = () => {
        if (!document.hidden) {
          setTimeout(() => pollActiveRelayHomeIfStale({ allowNetwork: true }), 400);
        }
      };
      document.addEventListener('visibilitychange', relayHomeVisHandler);
    };

    const syncRelaySessionCursorState = (sess, adapter) => {
      if (!sess || !adapter || adapter.id !== sess.relayId || !adapter.record?.entries?.__refs) return;
      const rawRefs = Array.isArray(adapter.record.entries.__refs) ? adapter.record.entries.__refs : [];
      sess.relayRefs = new Set(rawRefs);
      sess.relayClearedCount = Array.isArray(adapter.record.cleared_cursors) ? adapter.record.cleared_cursors.length : 0;
      sess.relayFirstRef = rawRefs.length > 0 ? rawRefs[0] : '';
      sess.relayLastRef = rawRefs.length > 0 ? rawRefs[rawRefs.length - 1] : '';
      const measure = measureRelayTimelineState(adapter.source, rawRefs, null);
      sess.relayMeasure = measure;
      sess.relayContentCount = measure.contentCount;
      sess.relayModuleItemsCount = measure.moduleItemsCount;
    };

    const applyPendingTopItems = (sess) => {
      if (!sess) return;
      const pending = Array.isArray(sess.pendingTopItems) ? sess.pendingTopItems : [];
      if (sess.relayId && activeTimelineCtx?.nativeSec?.isConnected) {
        const adapter = relayTimelineFor(activeTimelineCtx.nativeSec);
        if (adapter && adapter.id === sess.relayId) {
          if (pending.length > 0 && typeof adapter.revealHeldEntries === 'function') {
            try {
              adapter.revealHeldEntries();
            } catch (_) {}
            syncRelaySessionCursorState(sess, relayTimelineFor(activeTimelineCtx.nativeSec));
            setTimeout(() => {
              const latest = activeTimelineCtx?.nativeSec && relayTimelineFor(activeTimelineCtx.nativeSec);
              syncRelaySessionCursorState(sess, latest);
            }, 120);
          } else if (pending.length === 0 && typeof adapter.controller?.fetchInitialOrTop === 'function') {
            refreshRelayHomeFeed(sess, adapter);
            return;
          }
        }
      }
      if (pending.length === 0) {
        sess.hasNewAlert = false;
        sess.pendingAlertAvatars = [];
        sess.relayHeldSig = '';
        syncNewPostsNotice(sess);
        // If only a generic alert arrived without cached payload, trigger native refresh if available
        if (!sess.relayId && activeTimelineCtx && activeTimelineCtx.nativeSec) {
          const ctrl = findClassicTimelineController(activeTimelineCtx.nativeSec);
          if (ctrl && typeof ctrl.onRefresh === 'function') {
            try {
              ctrl.onRefresh();
            } catch (_) {}
          }
        }
        view.scrollToTop();
        return;
      }
      const toPrepend = [];
      let updatedExisting = false;
      for (let i = 0; i < pending.length; i++) {
        const norm = filterNormForDismissals(sess.feedKey, pending[i]);
        if (!norm || !norm.entry || !norm.entry.key) continue;
        const ids = collectNormTweetIds(norm);
        if (ids.length === 0 || ids.every((id) => sess.seenIds.has(id))) continue;
        if (mergeExistingSessionEntry(sess, norm)) {
          for (let k = 0; k < ids.length; k++) sess.seenIds.add(ids[k]);
          updatedExisting = true;
          continue;
        }
        for (let k = 0; k < ids.length; k++) sess.seenIds.add(ids[k]);
        toPrepend.push(norm);
      }
      sess.pendingTopItems = [];
      sess.pendingTopSeenIds.clear();
      sess.pendingAlertAvatars = [];
      sess.hasNewAlert = false;
      sess.relayHeldSig = '';

      if (toPrepend.length > 0 || updatedExisting) {
        if (sess.homeRefresh !== 'loading') sess.homeRefresh = '';
        sess.emptyAfterDismiss = false;
        sess.dismissAutoPageTries = 0;
        if (toPrepend.length > 0) {
          insertBatch(sess, toPrepend.filter(norm => norm.entry.pinned)
            .concat(toPrepend.filter(norm => !norm.entry.pinned)));
        }
        sess.updatedAt = Date.now();
        syncNewPostsNotice(sess);
        view.setScrollToTopOnNextUpdate?.(true);
        pushTimelineSessionToStore(sess);
        view.setScrollToTopOnNextUpdate?.(false);
        return;
      }
      syncNewPostsNotice(sess);
      view.scrollToTop();
    };

    const compareSortIndexDesc = (a, b) => {
      const sa = String(a || '').trim();
      const sb = String(b || '').trim();
      if (!/^\d+$/.test(sa) || !/^\d+$/.test(sb)) return 0;
      if (sa.length !== sb.length) return sa.length > sb.length ? 1 : -1;
      if (sa === sb) return 0;
      return sa > sb ? 1 : -1;
    };

    const ingestParsedPayload = (sess, parsed, reqCursor = '', { isTopPoll = false, viewerRevision = 0, rawContentAdded = undefined, preserveLoading = false } = {}) => {
      if (!parsed) return 0;
      for (const item of parsed.items) {
        if (typeof translationCtrl !== 'undefined' && translationCtrl) {
          translationCtrl.seedFromParsedItem(item);
        }
        for (const viewer of item.extraViewers || [item.viewer]) {
          if (!viewer) continue;
          viewer.revision = viewerRevision;
          if (sess.seenIds.has(viewer.id) && store.getAccountUid() === sess.accountUid) {
            store.reconcile(viewer);
          }
        }
      }

      if (parsed.topCursor) {
        sess.topCursor = parsed.topCursor;
        sess.knownTopCursors.add(parsed.topCursor);
      }
      const removedNative =
        Array.isArray(parsed.removedEntryIds) && parsed.removedEntryIds.length > 0
          ? removeEntryIdsFromSession(sess, new Set(parsed.removedEntryIds.map(String)))
          : false;
      if (removedNative) sess._pendingForceReplace = true;

      // Top poll / refresh isolation: buffer new posts for the top "Show N new posts" pill,
      // NEVER append to the bottom tail, NEVER clobber bottomCursor/reachedEnd, 0px layout shift.
      if (isTopPoll) {
        let addedTop = 0;
        const fresh = [];
        const avatarsByAuthor = new Map();
        for (let i = 0; i < parsed.items.length; i++) {
          const norm = filterNormForDismissals(sess.feedKey, parsed.items[i]);
          if (!norm) continue;
          const author = norm.tweet?.authorId || norm.tweet?.authorHandle?.toLowerCase();
          if (author && norm.tweet.avatar && !avatarsByAuthor.has(author)) {
            avatarsByAuthor.set(author, norm.tweet.avatar);
          }
          const ids = collectNormTweetIds(norm);
          if (ids.length === 0) continue;
          if (ids.every((id) => sess.seenIds.has(id) || sess.pendingTopSeenIds.has(id))) continue;
          for (let k = 0; k < ids.length; k++) sess.pendingTopSeenIds.add(ids[k]);
          fresh.push(norm);
          addedTop++;
        }
        for (const { tweet } of sess.pendingTopItems) {
          const author = tweet?.authorId || tweet?.authorHandle?.toLowerCase();
          const avatar = avatarsByAuthor.get(author);
          if (avatar) tweet.avatar = avatar;
        }
        if (fresh.length > 0) {
          sess.pendingTopItems = [...fresh, ...sess.pendingTopItems].slice(0, 200);
          const boundedIds = new Set();
          for (const norm of sess.pendingTopItems) {
            for (const id of collectNormTweetIds(norm)) boundedIds.add(id);
          }
          sess.pendingTopSeenIds = boundedIds;
        }
        if (parsed.hasShowAlert) {
          sess.hasNewAlert = true;
          sess.pendingAlertAvatars = parsed.alertAvatars?.slice(0, 3) || [];
        } else if (fresh.length > 0) {
          sess.pendingAlertAvatars = [];
        }
        sess.updatedAt = Date.now();
        syncNewPostsNotice(sess);
        return addedTop;
      }

      let added = 0;
      const newPinned = [];
      const entryMap = ensureSessionEntryMap(sess);
      for (let i = 0; i < parsed.items.length; i++) {
        const norm = filterNormForDismissals(sess.feedKey, parsed.items[i]);
        if (!norm || !norm.entry || !norm.entry.key) continue;
        const ids = collectNormTweetIds(norm);
        if (ids.length === 0 || ids.every((id) => sess.seenIds.has(id))) continue;
        if (mergeExistingSessionEntry(sess, norm)) {
          for (let k = 0; k < ids.length; k++) sess.seenIds.add(ids[k]);
          added++;
          continue;
        }
        if (norm.entry.pinned && sess.entries.length > 0) {
          newPinned.push(norm);
        } else {
          sess.entries.push(norm.entry);
          entryMap.set(norm.entry.key, norm.entry);
          appendNormTweetsAndViewers(sess, norm);
        }
        for (let k = 0; k < ids.length; k++) sess.seenIds.add(ids[k]);
        added++;
      }
      if (added > 0) {
        sess.emptyAfterDismiss = false;
        sess.dismissAutoPageTries = 0;
      }
      if (newPinned.length > 0) {
        insertBatch(sess, newPinned);
      }
      if (added > 0) sess.emptyPages = 0;
      else if (reqCursor) sess.emptyPages++;

      const nextBottom = parsed.bottomCursor || '';
      const isTerminalCursor =
        !nextBottom || nextBottom.startsWith('0|') || nextBottom.startsWith('-1|');
      const stalled = Boolean(reqCursor && nextBottom && nextBottom === reqCursor);
      const hasFreshBottom = Boolean(!isTerminalCursor && !stalled);
      const confirmedZeroRaw =
        typeof rawContentAdded === 'number'
          ? rawContentAdded === 0
          : parsed.items.length === 0;

      if (parsed.atBottom && !hasFreshBottom) {
        sess.bottomCursor = '';
        sess.reachedEnd = true;
      } else if (hasFreshBottom) {
        sess.knownBottomCursors.add(nextBottom);
        if (parsed.terminatedHint && reqCursor && added === 0 && confirmedZeroRaw) {
          // Confirmed genuine bottom end: server returned 0 content items AND terminated Bottom.
          sess.bottomCursor = '';
          sess.reachedEnd = true;
        } else {
          sess.bottomCursor = nextBottom;
          sess.reachedEnd = false;
        }
      } else if (nextBottom && (isTerminalCursor || (stalled && added === 0))) {
        sess.bottomCursor = '';
        sess.reachedEnd = true;
      } else if (added === 0 && sess.entries.length > 0 && !parsed.hasTopCursorOnly && reqCursor) {
        sess.bottomCursor = '';
        sess.reachedEnd = true;
      }
      if (parsed.hasShowAlert && sess.entries.length > 0) {
        sess.hasNewAlert = true;
        sess.pendingAlertAvatars = parsed.alertAvatars?.slice(0, 3) || [];
      }
      if (!preserveLoading) {
        sess.loading = false;
        sess.nativePendingUntil = 0;
      }
      sess.error = '';
      sess.updatedAt = Date.now();
      return added;
    };

    const ingestParsedTimelinePage = (sess, rawData, reqCursor = '', opts = {}) => {
      const parsed = parseMasonryTimelinePayload(rawData, `tl:${sess.feedKey}`);
      return ingestParsedPayload(sess, parsed, reqCursor, opts);
    };

    const hydrateSessionFromClassicRedux = (sess, nativeSec, preferredTimelineId = '', { preserveLoading = false } = {}) => {
      if (!sess || !nativeSec) return 0;
      let timelineId = String(preferredTimelineId || sess.expectedTimelineId || '');
      if (!timelineId) {
        const ctrl = findClassicTimelineController(nativeSec);
        timelineId = ctrl && ctrl.timelineId ? ctrl.timelineId : '';
      }
      if (!timelineId) return 0;
      // While X swaps same-URL tabs (Classic community Top / Latest / Media, pinned Home tabs), the previous
      // tab's <section> can still be mounted: never copy a timeline already owned by another session.
      for (const [otherKey, otherSess] of timelineSessions.entries()) {
        if (otherKey !== sess.feedKey && otherSess && otherSess.classicTimelineId === timelineId) return 0;
      }
      const parsed = parseClassicReduxTimeline(timelineId, `tl:${sess.feedKey}`);
      if (!parsed || parsed.items.length === 0) return 0;
      sess.classicTimelineId = timelineId;
      return ingestParsedPayload(sess, parsed, '', { preserveLoading });
    };

    const requestTimelineDirectPage = async (sess, myUid, { allowHomeEmergency = false } = {}) => {
      const epoch = generation;
      if (!owns(sess, epoch) || sess.relayId || getTimelineCooldownUntil(myUid) > Date.now()) return false;
      const canDirect = Boolean(
        sess &&
          ((sess.capabilities && sess.capabilities.directPagination) ||
            (allowHomeEmergency && sess.routeKind === 'home'))
      );
      if (!canDirect) return false;
      if (!sess.lastReqMeta || !sess.bottomCursor || !myUid) return false;
      const reqCursor = sess.bottomCursor;
      const viewerRevision = store.revision();
      const method = String(sess.lastReqMeta.method || 'GET').toUpperCase();
      sess.loading = true;
      sess.error = '';
      pushTimelineSessionToStore(sess);
      try {
        let reqUrl = sess.lastReqMeta.url;
        let reqBody = undefined;
        if (method === 'POST' && sess.lastReqMeta.sendBody && sess.lastReqMeta.sendBody.trim().startsWith('{')) {
          const bodyObj = JSON.parse(sess.lastReqMeta.sendBody);
          if (!bodyObj.variables || typeof bodyObj.variables !== 'object') bodyObj.variables = {};
          bodyObj.variables.cursor = reqCursor;
          reqBody = JSON.stringify(bodyObj);
        } else {
          const u = new URL(sess.lastReqMeta.url, location.origin);
          const rawVars = u.searchParams.get('variables');
          const vars = rawVars ? JSON.parse(rawVars) : {};
          vars.cursor = reqCursor;
          u.searchParams.set('variables', JSON.stringify(vars));
          reqUrl = u.toString();
        }
        const res = await xApi(reqUrl, {
          method,
          body: reqBody,
          contentType: 'application/json',
          timeoutMs: 15_000,
          expectedAccountUid: myUid,
        });
        if (!owns(sess, epoch) || sess.bottomCursor !== reqCursor) return false;
        if (!res.ok || !res.data) {
          if (res.status === 429) {
            const nextUntil = res.rateLimitedUntil || Date.now() + 2 * 60_000;
            setAccountCooldown(myUid, 'timeline', nextUntil, {
              handle: getLoggedInHandle(),
              source: 'direct',
              reason: 'HTTP 429',
            });
            const waitSec = Math.max(5, Math.ceil((nextUntil - Date.now()) / 1000));
            sess.error = t('likes_rl_err', { sec: waitSec });
          } else {
            sess.error = t('likes_net_err');
          }
          return false;
        }
        resetAccountCooldownStrikes(myUid, 'timeline');
        const added = ingestParsedTimelinePage(sess, res.data, reqCursor, { viewerRevision });
        if (added === 0 && !sess.reachedEnd && sess.bottomCursor && sess.emptyPages < 5) {
          setTimeout(() => {
            if (owns(sess, epoch) && activeTimelineCtx?.feedKey === sess.feedKey) {
              requestTimelineNextPage({ fromUserClick: false });
            }
          }, 260);
        }
        return true;
      } catch (_) {
        if (owns(sess, epoch)) sess.error = t('likes_net_err');
        return false;
      } finally {
        if (owns(sess, epoch)) {
          sess.loading = false;
          pushTimelineSessionToStore(sess);
        }
      }
    };

    const resetTimelineSessionData = (sess) => {
      if (!sess) return;
      sess.entries = [];
      sess.tweets = [];
      sess.viewers = [];
      sess.entryByKey = new Map();
      sess.seenIds = new Set();
      sess.bottomCursor = '';
      sess.topCursor = '';
      sess.knownBottomCursors = new Set();
      sess.knownTopCursors = new Set();
      sess.pendingTopItems = [];
      sess.pendingTopSeenIds = new Set();
      sess.pendingAlertAvatars = [];
      sess.hasNewAlert = false;
      sess.reachedEnd = false;
      sess.loading = false;
      sess.error = '';
      sess.homeRefresh = '';
      sess.savedAnchor = null;
      sess.savedHeaderScrollTop = null;
      sess.emptyPages = 0;
      sess.emptyAfterDismiss = false;
      sess.dismissAutoPageTries = 0;
      sess.nativePendingUntil = 0;
      sess.relayRefs = null;
      sess.relayMeasure = null;
      sess.relayContentCount = 0;
      sess.relayModuleItemsCount = 0;
      sess.relayClearedCount = 0;
      sess.relayFirstRef = '';
      sess.relayLastRef = '';
      sess.relayHeldSig = '';
      sess.orderVersion = (sess.orderVersion || 0) + 1;
      sess.updatedAt = Date.now();
    };

    const detectRelayTimelineReset = (sess, adapter) => {
      if (!sess || !adapter || !adapter.record) return false;
      const curClearedLen = Array.isArray(adapter.record.cleared_cursors)
        ? adapter.record.cleared_cursors.length
        : 0;
      if (typeof sess.relayClearedCount === 'number' && curClearedLen > sess.relayClearedCount) {
        return true;
      }
      if (!sess.relayRefs || sess.relayRefs.size === 0) return false;
      const curRefs = adapter.record.entries?.__refs;
      if (!Array.isArray(curRefs) || curRefs.length === 0) return false;
      let contentSeen = 0;
      let overlap = 0;
      for (let i = 0; i < curRefs.length; i++) {
        const refId = curRefs[i];
        const rec = adapter.source.get(refId);
        const content = rec?.content?.__ref ? adapter.source.get(rec.content.__ref) : null;
        if (content?.__typename === 'TimelineTimelineCursor') continue;
        contentSeen++;
        if (sess.relayRefs.has(refId)) {
          overlap++;
          break;
        }
      }
      return contentSeen > 0 && overlap === 0;
    };

    const CLASSIC_SEEN_STORAGE_PREFIX = 'xenh_classic_home_seen_v1:';
    const CLASSIC_SEEN_MAX_IDS = 600;
    const classicSeenByUid = new Map(); // uid -> { pending: string[], known: Set<string> }

    const getClassicSeenBucket = (uid) => {
      const id = String(uid || '').trim();
      if (!/^\d+$/.test(id)) return null;
      let bucket = classicSeenByUid.get(id);
      if (bucket) return bucket;
      let pending = [];
      let knownArr = [];
      try {
        const raw = sessionStorage.getItem(CLASSIC_SEEN_STORAGE_PREFIX + id);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed?.pending)) {
            pending = parsed.pending.filter((v) => typeof v === 'string' && /^\d+$/.test(v)).slice(-CLASSIC_SEEN_MAX_IDS);
          }
          if (Array.isArray(parsed?.known)) {
            knownArr = parsed.known.filter((v) => typeof v === 'string' && /^\d+$/.test(v)).slice(-CLASSIC_SEEN_MAX_IDS);
          }
        }
      } catch (_) {}
      bucket = { pending, known: new Set([...knownArr, ...pending]) };
      classicSeenByUid.set(id, bucket);
      return bucket;
    };

    const persistClassicSeenBucket = (uid, bucket) => {
      if (!uid || !bucket) return;
      try {
        const knownTail = Array.from(bucket.known).slice(-CLASSIC_SEEN_MAX_IDS);
        sessionStorage.setItem(
          CLASSIC_SEEN_STORAGE_PREFIX + uid,
          JSON.stringify({ pending: bucket.pending.slice(-CLASSIC_SEEN_MAX_IDS), known: knownTail })
        );
      } catch (_) {}
    };

    const recordClassicHomeSeenIds = (uid, ids) => {
      if (!Array.isArray(ids) || ids.length === 0) return;
      const bucket = getClassicSeenBucket(uid);
      if (!bucket) return;
      let changed = false;
      for (let i = 0; i < ids.length; i++) {
        const tid = String(ids[i] || '').trim();
        if (!/^\d+$/.test(tid) || bucket.known.has(tid)) continue;
        bucket.known.add(tid);
        bucket.pending.push(tid);
        if (bucket.pending.length > CLASSIC_SEEN_MAX_IDS) {
          bucket.pending.splice(0, bucket.pending.length - CLASSIC_SEEN_MAX_IDS);
        }
        if (bucket.known.size > CLASSIC_SEEN_MAX_IDS * 2) {
          const trimmed = Array.from(bucket.known).slice(-CLASSIC_SEEN_MAX_IDS);
          bucket.known = new Set([...trimmed, ...bucket.pending]);
        }
        changed = true;
      }
      if (changed) persistClassicSeenBucket(uid, bucket);
    };

    const augmentHomeSeenTweetIds = (urlStr, sendBody, uid) => {
      if (!state.config.enableMasonryFeed || !isPageEnabled('home')) return null;
      if (typeof isNewXWebFrontend === 'function' && isNewXWebFrontend()) return null;
      if (!urlStr || typeof sendBody !== 'string' || !sendBody.trim().startsWith('{')) return null;
      if (!/\/graphql\/[^/]+\/(?:HomeTimeline|HomeLatestTimeline(?:Query)?)(?:[/?#]|$)/i.test(urlStr)) {
        return null;
      }
      const curUid = String(getLoggedInUserId() || '').trim();
      const acctUid = String(uid || '').trim();
      if (!curUid || !acctUid || acctUid !== curUid) return null;
      const bucket = getClassicSeenBucket(acctUid);
      if (!bucket || bucket.pending.length === 0) return null;
      try {
        const bodyObj = JSON.parse(sendBody);
        if (!bodyObj || typeof bodyObj !== 'object' || !bodyObj.variables || typeof bodyObj.variables !== 'object') {
          return null;
        }
        const existing = Array.isArray(bodyObj.variables.seenTweetIds)
          ? bodyObj.variables.seenTweetIds.map(String)
          : [];
        const existingSet = new Set(existing);
        const maxAppend = Math.min(200, Math.max(0, 250 - existing.length));
        const merged = existing.slice();
        const injectedIds = [];
        let addedNew = 0;
        for (let i = 0; i < bucket.pending.length; i++) {
          const tid = String(bucket.pending[i]);
          if (existingSet.has(tid)) {
            injectedIds.push(tid);
            continue;
          }
          if (addedNew >= maxAppend) break;
          existingSet.add(tid);
          merged.push(tid);
          injectedIds.push(tid);
          addedNew++;
        }
        if (addedNew === 0) return null;
        bodyObj.variables.seenTweetIds = merged;
        return { body: JSON.stringify(bodyObj), injectedIds, uid: acctUid };
      } catch (_) {
        return null;
      }
    };

    const confirmHomeSeenTweetIds = (uid, injectedIds) => {
      if (!Array.isArray(injectedIds) || injectedIds.length === 0) return;
      const acctUid = String(uid || '').trim();
      const bucket = getClassicSeenBucket(acctUid);
      if (!bucket || bucket.pending.length === 0) return;
      const done = new Set(injectedIds.map(String));
      const nextPending = bucket.pending.filter((id) => !done.has(id));
      if (nextPending.length !== bucket.pending.length) {
        bucket.pending = nextPending;
        persistClassicSeenBucket(acctUid, bucket);
      }
    };

    const collectImpressionRecordsForCard = ({ entry, tweet, position }) => {
      if (!entry || !tweet) return [];
      const out = [];
      if (entry.kind === 'thread' && Array.isArray(entry.threadTweetIds) && entry.threadTweetIds.length > 0) {
        const threadTweets = entry.threadTweetIds
          .map((id) => store.getTweet(id))
          .filter(Boolean);
        const displayedTweets =
          threadTweets.length > 3
            ? [threadTweets[0], threadTweets[threadTweets.length - 1]]
            : threadTweets;
        const metaById = new Map();
        if (Array.isArray(entry.threadEntryMeta)) {
          for (let i = 0; i < entry.threadEntryMeta.length; i++) {
            const m = entry.threadEntryMeta[i];
            if (m && m.tweetId) metaById.set(String(m.tweetId), m);
          }
        }
        for (let i = 0; i < displayedTweets.length; i++) {
          const tw = displayedTweets[i];
          const tid = String(tw.id);
          const meta = metaById.get(tid) || {
            tweetId: tid,
            nativeEntryId: `tweet-${tid}`,
            retweetingTweetId: '',
            suggestionDetails: entry.suggestionDetails || null,
          };
          const item = buildRelayImpressionItem(entry, tw, position, meta);
          if (item) {
            out.push({
              entryId: String(meta.nativeEntryId || `tweet-${tid}`),
              tweetId: tid,
              retweetingTweetId: String(meta.retweetingTweetId || ''),
              item,
            });
          }
        }
        return out;
      }
      const item = buildRelayImpressionItem(entry, tweet, position, null);
      if (item) {
        out.push({
          entryId: String(entry.nativeEntryId || (entry.retweetingTweetId ? `tweet-${entry.retweetingTweetId}` : `tweet-${tweet.id}`)),
          tweetId: String(tweet.id),
          retweetingTweetId: String(entry.retweetingTweetId || ''),
          item,
        });
      }
      return out;
    };

    const reportedImpressionKeys = new Set(); // `${feedKey}|${entryId}|${tweetId}`
    const reportedLingerKeys = new Set();
    const reportedFlushKeys = new Set();
    const filterUnreportedRecords = (records, seenSet, feedKey) => {
      if (!Array.isArray(records) || records.length === 0) return [];
      const fk = String(feedKey || '');
      const delta = [];
      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        if (!rec) continue;
        const rk = `${fk}|${rec.entryId}|${rec.tweetId}`;
        if (seenSet.has(rk)) continue;
        if (seenSet.size >= 2000) {
          const oldest = seenSet.values().next().value;
          if (oldest !== undefined) seenSet.delete(oldest);
        }
        seenSet.add(rk);
        delta.push(rec);
      }
      return delta;
    };

    const reportHomeCardImpression = (payload) => {
      if (activeMode !== 'timeline' || !activeTimelineCtx || activeTimelineCtx.route?.kind !== 'home') return;
      const records = filterUnreportedRecords(
        collectImpressionRecordsForCard(payload),
        reportedImpressionKeys,
        activeTimelineCtx.feedKey
      );
      if (records.length === 0) return;
      const sink = findRelayImpressionSink(activeTimelineCtx.nativeSec);
      if (sink) {
        try {
          const impressions = records.map((r) => ({ id: r.entryId, item: r.item }));
          sink.dispatch(cloneToPageSafe({ impressions, lingers: [] }));
        } catch (_) {}
      }
    };

    const reportHomeCardLinger = (payload) => {
      if (activeMode !== 'timeline' || !activeTimelineCtx || activeTimelineCtx.route?.kind !== 'home') return;
      const targetSet = payload?.phase === 'linger' ? reportedLingerKeys : reportedFlushKeys;
      const records = filterUnreportedRecords(
        collectImpressionRecordsForCard(payload),
        targetSet,
        activeTimelineCtx.feedKey
      );
      if (records.length === 0) return;
      const sink = findRelayImpressionSink(activeTimelineCtx.nativeSec);
      if (sink) {
        try {
          if (payload.phase === 'linger') {
            for (let i = 0; i < records.length; i++) {
              sink.onLinger(records[i].entryId, cloneToPageSafe(records[i].item));
            }
          } else if (payload.phase === 'flush') {
            const startMs = Number(payload.startMs) || Date.now();
            const endMs = Math.max(startMs, Number(payload.endMs) || Date.now());
            const lingers = records.map((r) => ({
              id: r.entryId,
              item: r.item,
              start: startMs,
              end: endMs,
            }));
            sink.dispatch(cloneToPageSafe({ impressions: [], lingers }));
          }
        } catch (_) {}
        return;
      }
      // Classic X fallback: queue seen tweet IDs so the next HomeTimeline / HomeLatestTimeline XHR sends them
      const uid = activeTimelineCtx.route?.accountUid || getLoggedInUserId();
      const ids = [];
      for (let i = 0; i < records.length; i++) {
        if (records[i].tweetId) ids.push(records[i].tweetId);
        if (records[i].retweetingTweetId) ids.push(records[i].retweetingTweetId);
      }
      recordClassicHomeSeenIds(uid, ids);
    };

    const readRelayPage = (sess, adapter, cursor = '', { rawContentAdded, forceTop = false } = {}) => {
      if (!adapter || (sess.relayId && adapter.id !== sess.relayId)) return false;
      const rawRefs = Array.isArray(adapter.record.entries?.__refs) ? adapter.record.entries.__refs : [];
      const clearedCount = Array.isArray(adapter.record.cleared_cursors) ? adapter.record.cleared_cursors.length : 0;
      const prevRefs = sess.relayRefs;
      const page = relayTimelinePage(adapter, 'tl:' + sess.feedKey, prevRefs);
      let prunedNative = false;
      let hadMiddleReplacement = false;
      if (prevRefs && prevRefs.size > 0 && sess.entries.length > 0) {
        const curRefSet = new Set(rawRefs);
        const removedEids = new Set();
        for (const oldRef of prevRefs) {
          const rec = adapter.source.get(oldRef);
          const eid = String(rec?.entry_id || '');
          if (!eid) continue;
          if (rec?.is_dismissed === true || (rawRefs.length > 0 && !curRefSet.has(oldRef))) {
            removedEids.add(eid);
          }
        }
        if (removedEids.size > 0) {
          prunedNative = removeEntryIdsFromSession(sess, removedEids, { releaseSeenIds: true });
          const hasNewRef = rawRefs.some((r) => !prevRefs.has(r));
          if (prunedNative && hasNewRef) {
            hadMiddleReplacement = true;
          }
        }
      }
      if (!page || (!page.items.length && !sess.entries.length && !prunedNative)) return false;
      sess.relayId = adapter.id;
      sess.relayRefs = page.refs;
      sess.relayClearedCount = clearedCount;
      sess.relayFirstRef = rawRefs.length > 0 ? rawRefs[0] : '';
      sess.relayLastRef = rawRefs.length > 0 ? rawRefs[rawRefs.length - 1] : '';
      const measure = measureRelayTimelineState(adapter.source, adapter.record.entries.__refs, sess.relayMeasure);
      sess.relayMeasure = measure;
      sess.relayContentCount = measure.contentCount;
      sess.relayModuleItemsCount = measure.moduleItemsCount;
      const top =
        forceTop ||
        Boolean(!hadMiddleReplacement && !cursor && sess.entries.length && sess.routeKind === 'home' && page.bottomCursor === sess.bottomCursor);
      if (top && page.items.length > 0 && recentCreatedTweetIds.size > 0) {
        const ownFresh = [];
        const restItems = [];
        for (let i = 0; i < page.items.length; i++) {
          const it = page.items[i];
          const tid = it?.tweet?.id ? String(it.tweet.id) : '';
          if (tid && isRecentCreatedTweetId(tid)) ownFresh.push(it);
          else restItems.push(it);
        }
        if (ownFresh.length > 0) {
          const toInsert = [];
          for (let i = 0; i < ownFresh.length; i++) {
            const norm = filterNormForDismissals(sess.feedKey, ownFresh[i]);
            if (!norm || !norm.entry || !norm.entry.key) continue;
            const ids = collectNormTweetIds(norm);
            if (ids.length === 0 || ids.every((id) => sess.seenIds.has(id))) continue;
            for (let k = 0; k < ids.length; k++) sess.seenIds.add(ids[k]);
            toInsert.push(norm);
          }
          if (toInsert.length > 0) {
            insertBatch(sess, toInsert);
            sess.emptyAfterDismiss = false;
            sess.updatedAt = Date.now();
          }
          page.items = restItems;
        }
      }
      // Pass viewerRevision: 0 so cached Relay records never overwrite confirmed Masonry viewer actions.
      ingestParsedPayload(sess, page, cursor, { isTopPoll: top, viewerRevision: 0, rawContentAdded });
      if (hadMiddleReplacement && rawRefs.length > 0 && sess.entries.length > 1) {
        const orderByEid = new Map();
        for (let i = 0; i < rawRefs.length; i++) {
          const rec = adapter.source.get(rawRefs[i]);
          const eid = String(rec?.entry_id || '');
          if (eid && !orderByEid.has(eid)) orderByEid.set(eid, i);
        }
        const entryOrder = (en, fallbackIdx) => {
          if (!en) return 1e9 + fallbackIdx;
          if (en.pinned) return -1e6 + fallbackIdx;
          const mod = en.moduleId ? orderByEid.get(String(en.moduleId)) : undefined;
          if (mod !== undefined) return mod;
          const nat = en.nativeEntryId ? orderByEid.get(String(en.nativeEntryId)) : undefined;
          if (nat !== undefined) return nat;
          const twEid = en.tweetId ? orderByEid.get(`tweet-${en.tweetId}`) : undefined;
          if (twEid !== undefined) return twEid;
          const rtEid = en.retweetingTweetId ? orderByEid.get(`tweet-${en.retweetingTweetId}`) : undefined;
          if (rtEid !== undefined) return rtEid;
          return 1e8 + fallbackIdx;
        };
        const indexed = sess.entries.map((en, idx) => ({ en, ord: entryOrder(en, idx), idx }));
        indexed.sort((a, b) => (a.ord !== b.ord ? a.ord - b.ord : a.idx - b.idx));
        sess.entries = indexed.map((x) => x.en);
        if (sess.entryByKey instanceof Map) {
          sess.entryByKey.clear();
          for (let i = 0; i < sess.entries.length; i++) {
            if (sess.entries[i] && sess.entries[i].key) sess.entryByKey.set(sess.entries[i].key, sess.entries[i]);
          }
        }
        sess.orderVersion = (sess.orderVersion || 0) + 1;
      }
      if ((prunedNative || hadMiddleReplacement) && activeMode === 'timeline' && activeTimelineCtx?.feedKey === sess.feedKey) {
        pushTimelineSessionToStore(sess, { forceReplace: true });
      }
      return true;
    };

    const requestRelayBottom = async (sess, section) => {
      const epoch = generation;
      const cursor = sess.bottomCursor;
      let liveSection = section;
      let adapter = relayTimelineFor(liveSection);
      if ((!adapter?.controller && typeof adapter?.fetchPage !== 'function') || adapter.id !== sess.relayId) {
        const primary = getPrimaryColumn() || document.querySelector('main');
        const refound = primary && activeTimelineCtx?.route ? findMasonryTimelineSection(primary, activeTimelineCtx.route.kind) : null;
        if (refound?.nativeSec && refound.nativeSec !== liveSection) {
          const nextAdapter = relayTimelineFor(refound.nativeSec);
          if (nextAdapter && nextAdapter.id === sess.relayId && (nextAdapter.controller || typeof nextAdapter.fetchPage === 'function')) {
            liveSection = refound.nativeSec;
            if (activeTimelineCtx) activeTimelineCtx.nativeSec = liveSection;
            adapter = nextAdapter;
          }
        }
      }
      if ((!adapter?.controller && typeof adapter?.fetchPage !== 'function') || adapter.id !== sess.relayId) {
        // Never tear down a healthy rendered Masonry feed on a transient pagination adapter gap;
        // expose retryable footer error state and let the user or next sync recover seamlessly.
        if (owns(sess, epoch)) {
          sess.loading = false;
          sess.error = t('likes_net_err');
          pushTimelineSessionToStore(sess);
        }
        return;
      }
      if (!cursor) {
        sess.reachedEnd = true;
        pushTimelineSessionToStore(sess);
        return;
      }
      const prevMeasure = measureRelayTimelineState(adapter.source, adapter.record.entries.__refs, sess.relayMeasure);
      sess.relayMeasure = prevMeasure;
      const wasTerminated = adapter.record.is_terminated_at_bottom === true;
      sess.loading = true;
      sess.error = '';
      pushTimelineSessionToStore(sess);
      try {
        let pending = null;
        if (!wasTerminated && adapter.record.bottom_cursor === cursor &&
            adapter.controller && !adapter.controller.isBottomLoading) {
          // X's own near-bottom handler invokes this controller with no arguments.
          pending = adapter.controller.fetchBottom();
        } else if (typeof adapter.fetchPage === 'function') {
          // Fallback when Relay's is_terminated_at_bottom was poisoned by a top-refresh
          // TimelineTerminateTimeline(Bottom) (e.g. UserRepostsTimeline) while bottom_cursor still has pages.
          pending = adapter.fetchPage(cursor);
        }
        if (pending?.then) {
          let timer;
          try {
            await Promise.race([pending, new Promise((_, reject) => {
              timer = setTimeout(() => reject(new Error('Relay timeout')), 15000);
            })]);
          } finally {
            clearTimeout(timer);
          }
        }
        let missingSectionTries = 0;
        let settledEmptyChecks = 0;
        for (let i = 0; i < 80; i++) {
          await new Promise(resolve => setTimeout(resolve, i === 0 ? 60 : 150));
          if (!owns(sess, epoch) || !sess.loading) return;
          let next = relayTimelineFor(liveSection);
          let reboundNow = false;
          if (!next || next.id !== adapter.id) {
            const primary = getPrimaryColumn() || document.querySelector('main');
            const refound =
              primary && activeTimelineCtx?.route
                ? findMasonryTimelineSection(primary, activeTimelineCtx.route.kind)
                : null;
            if (refound?.nativeSec) {
              const nextAdapter = relayTimelineFor(refound.nativeSec);
              if (nextAdapter && nextAdapter.id === adapter.id) {
                liveSection = refound.nativeSec;
                if (activeTimelineCtx) activeTimelineCtx.nativeSec = liveSection;
                next = nextAdapter;
                reboundNow = true;
              }
            }
          }
          if (!next || next.id !== adapter.id) {
            settledEmptyChecks = 0;
            if (++missingSectionTries <= 12) continue;
            break;
          }
          missingSectionTries = 0;
          if (reboundNow) settledEmptyChecks = 0;
          const nextMeasure = measureRelayTimelineState(next.source, next.record.entries.__refs, sess.relayMeasure);
          const rawContentAdded = Math.max(
            0,
            (nextMeasure.contentCount - prevMeasure.contentCount) +
              (nextMeasure.moduleItemsCount - prevMeasure.moduleItemsCount)
          );
          const cursorChanged = next.record.bottom_cursor !== cursor;
          const newlyTerminated = !wasTerminated && next.record.is_terminated_at_bottom === true;
          if (pending && rawContentAdded === 0 && !cursorChanged && !newlyTerminated) {
            settledEmptyChecks++;
          } else {
            settledEmptyChecks = 0;
          }
          const settledEmptyAfterFetch = Boolean(pending && settledEmptyChecks >= 3 && rawContentAdded === 0);
          if (rawContentAdded > 0 || cursorChanged || newlyTerminated || settledEmptyAfterFetch) {
            if (rawContentAdded === 0 && (next.record.is_terminated_at_bottom === true || !next.record.bottom_cursor || !cursorChanged)) {
              sess.relayRefs = new Set(next.record.entries.__refs);
              sess.relayMeasure = nextMeasure;
              sess.relayContentCount = nextMeasure.contentCount;
              sess.relayModuleItemsCount = nextMeasure.moduleItemsCount;
              sess.bottomCursor = '';
              sess.reachedEnd = true;
              return;
            }
            if (readRelayPage(sess, next, cursor, { rawContentAdded })) {
              if (!sess.reachedEnd && sess.emptyPages > 0 && sess.emptyPages < 5) {
                setTimeout(() => {
                  if (owns(sess, epoch)) requestTimelineNextPage();
                }, 260);
              }
              return;
            }
            break;
          }
        }
        throw new Error('No Relay cursor progress');
      } catch (_) {
        if (owns(sess, epoch)) sess.error = t('likes_net_err');
      } finally {
        if (owns(sess, epoch)) {
          sess.loading = false;
          pushTimelineSessionToStore(sess);
        }
      }
    };

    const requestTimelineNextPage = async ({ fromUserClick = false } = {}) => {
      if (activeMode !== 'timeline' || !activeTimelineCtx) return;
      const sess = timelineSessions.get(activeTimelineCtx.feedKey);
      const epoch = generation;
      if (!sess || !owns(sess, epoch) || sess.loading || sess.reachedEnd || (sess.error && !fromUserClick)) return;
      if (fromUserClick) sess.emptyPages = 0;
      const now = Date.now();
      const myUid = getLoggedInUserId();
      const cdUntil = getTimelineCooldownUntil(myUid);
      if (cdUntil > now) {
        // Strict cooldown guard: never switch pagination methods while timeline cooldown is active
        const waitSec = Math.max(5, Math.ceil((cdUntil - now) / 1000));
        sess.error = t('likes_rl_err', { sec: waitSec });
        sess.loading = false;
        sess.nativePendingUntil = 0;
        pushTimelineSessionToStore(sess);
        return;
      }
      if (!fromUserClick && sess.nativePendingUntil > now) return;

      // Refresh nativeSec if React replaced the hidden <section>
      if (!activeTimelineCtx.nativeSec || !activeTimelineCtx.nativeSec.isConnected) {
        syncTimelinePage();
        return;
      }
      if (sess.relayId) return requestRelayBottom(sess, activeTimelineCtx.nativeSec);

      // Priority 1: Classic X native pagination callback (fetchBottom / onNearBottom) — 0 scrollY movement, official headers!
      const ctrl = findClassicTimelineController(activeTimelineCtx.nativeSec);
      const expectedTlId =
        (activeTimelineCtx.route && activeTimelineCtx.route.expectedTimelineId) ||
        sess.expectedTimelineId ||
        '';
      const activeTlId = (ctrl && ctrl.timelineId) || expectedTlId;
      const isHomeDynamicMatch = Boolean(
        sess.routeKind === 'home' &&
          ctrl &&
          ctrl.timelineId &&
          /^home-/i.test(ctrl.timelineId) &&
          ((expectedTlId === 'home-graphQL-latest') === /latest/i.test(ctrl.timelineId))
      );
      const ctrlMatchesRoute =
        !expectedTlId || !ctrl || !ctrl.timelineId || ctrl.timelineId === expectedTlId || isHomeDynamicMatch;

      if (activeTlId && ctrlMatchesRoute) {
        const reduxSt = getClassicReduxTimelineStatus(activeTlId);
        if (reduxSt && reduxSt.atBottom) {
          // Hydrate any remaining Redux entries we missed before marking reachedEnd
          hydrateSessionFromClassicRedux(sess, activeTimelineCtx.nativeSec, activeTlId);
          const hasValidCur = Boolean(
            sess.bottomCursor && !sess.bottomCursor.startsWith('0|') && !sess.bottomCursor.startsWith('-1|')
          );
          if (hasValidCur && sess.lastReqMeta) {
            const ok = await requestTimelineDirectPage(sess, myUid, { allowHomeEmergency: true });
            if (ok || !owns(sess, epoch)) return;
          }
          sess.bottomCursor = '';
          sess.reachedEnd = true;
          sess.loading = false;
          sess.nativePendingUntil = 0;
          pushTimelineSessionToStore(sess);
          return;
        }
      }

      const canNativeFetch = Boolean(
        ctrl && ctrlMatchesRoute && (typeof ctrl.fetchBottom === 'function' || typeof ctrl.onNearBottom === 'function')
      );
      if (canNativeFetch) {
        if (ctrl.bottomFetchStatus === 'loading') return;
        const prevCount = sess.entries.length;
        const prevCursor = sess.bottomCursor;
        sess.loading = true;
        sess.error = '';
        sess.nativePendingUntil = now + 5000;
        pushTimelineSessionToStore(sess);

        const settleNativeAttempt = async (rawNativeResult) => {
          if (!owns(sess, epoch) || !sess.loading || sess.bottomCursor !== prevCursor) return;
          if (activeMode !== 'timeline' || !activeTimelineCtx || activeTimelineCtx.feedKey !== sess.feedKey) {
            sess.loading = false;
            sess.nativePendingUntil = 0;
            return;
          }
          const nativeResult =
            rawNativeResult && typeof rawNativeResult === 'object'
              ? clonePageDataToSandbox(rawNativeResult)
              : null;
          const performed = nativeResult ? nativeResult.performed : undefined;
          const empty = nativeResult ? nativeResult.empty : undefined;

          // If observeGqlResponse did not capture new entries, pull losslessly from Classic X Redux
          // without prematurely clearing sess.loading so settleNativeAttempt always publishes once.
          if (sess.entries.length === prevCount && activeTlId) {
            hydrateSessionFromClassicRedux(sess, activeTimelineCtx.nativeSec, activeTlId, { preserveLoading: true });
          }

          const postReduxSt = activeTlId ? getClassicReduxTimelineStatus(activeTlId) : null;
          if (postReduxSt && postReduxSt.atBottom) {
            const hasValidPostCur = Boolean(
              sess.bottomCursor &&
                sess.bottomCursor !== prevCursor &&
                !sess.bottomCursor.startsWith('0|') &&
                !sess.bottomCursor.startsWith('-1|')
            );
            if (!hasValidPostCur) {
              sess.bottomCursor = '';
              sess.reachedEnd = true;
            }
            sess.loading = false;
            sess.nativePendingUntil = 0;
            pushTimelineSessionToStore(sess);
            return;
          }

          // Native fetchBottom explicitly refused to run (performed === false)
          if (performed === false) {
            sess.loading = false;
            sess.nativePendingUntil = 0;
            const ok = await requestTimelineDirectPage(sess, myUid, { allowHomeEmergency: true });
            if (ok || !owns(sess, epoch)) return;
            if (empty === true) {
              sess.bottomCursor = '';
              sess.reachedEnd = true;
            } else if (!sess.error) sess.error = t('likes_net_err');
            pushTimelineSessionToStore(sess);
            return;
          }

          // Safety release if native request settled without updating session
          if (sess.loading) {
            sess.loading = false;
            sess.nativePendingUntil = 0;
            if (sess.entries.length === prevCount && sess.bottomCursor === prevCursor) {
              sess.error = t('likes_net_err');
            }
            pushTimelineSessionToStore(sess);
          }
        };

        try {
          if (typeof ctrl.fetchBottom === 'function') {
            const pr = ctrl.fetchBottom(ctrl.fetchOptions);
            if (pr && typeof pr.then === 'function') {
              let settled = false;
              const fallbackTimer = setTimeout(() => {
                if (settled) return;
                settled = true;
                settleNativeAttempt(null);
              }, 5500);
              pr.then(
                exportToPage((res) => {
                  if (settled) return;
                  settled = true;
                  clearTimeout(fallbackTimer);
                  setTimeout(() => settleNativeAttempt(res), 80);
                }),
                exportToPage(() => {
                  if (settled) return;
                  settled = true;
                  clearTimeout(fallbackTimer);
                  settleNativeAttempt(null);
                })
              );
              return;
            }
          }
          if (typeof ctrl.fetchBottom !== 'function' && typeof ctrl.onNearBottom === 'function') {
            ctrl.onNearBottom();
            setTimeout(() => {
              if (sess.loading && Date.now() >= sess.nativePendingUntil - 300) {
                settleNativeAttempt(null);
              }
            }, 4800);
            return;
          }
          setTimeout(() => settleNativeAttempt(null), 5500);
          return;
        } catch (_) {
          settleNativeAttempt(null);
          return;
        }
      }

      // Priority 2: Direct pagination via captured endpoint + bottomCursor (with /home emergency fallback if native unavailable)
      const directOk = await requestTimelineDirectPage(sess, myUid, { allowHomeEmergency: true });
      if (!directOk && owns(sess, epoch) && !sess.error) {
        sess.error = t('likes_net_err');
        pushTimelineSessionToStore(sess);
      }
      if (!directOk && fromUserClick && owns(sess, epoch)) {
        try {
          console.warn('[X-Enhancer] Masonry loadMore fallback exhausted:', {
            routeKind: sess.routeKind,
            hasSec: Boolean(activeTimelineCtx.nativeSec && activeTimelineCtx.nativeSec.isConnected),
            hasCtrl: Boolean(ctrl),
            expectedTlId,
            ctrlMatchesRoute,
            hasFetchBottom: Boolean(ctrl && typeof ctrl.fetchBottom === 'function'),
            hasOnNearBottom: Boolean(ctrl && typeof ctrl.onNearBottom === 'function'),
            hasLastReq: Boolean(sess.lastReqMeta),
            hasCursor: Boolean(sess.bottomCursor),
            isFirefox: IS_FIREFOX,
          });
        } catch (_) {}
      }
    };

    const refreshRelayHomeFeed = async (sess, adapter) => {
      const epoch = generation;
      if (sess.homeRefresh === 'loading') return;
      syncRelayHeldEntries(sess, adapter);
      if (sess.pendingTopItems.length) {
        applyPendingTopItems(sess);
        return;
      }
      const cdUntil = getTimelineCooldownUntil(sess.accountUid);
      if (cdUntil > Date.now()) {
        const waitSec = Math.max(5, Math.ceil((cdUntil - Date.now()) / 1000));
        sess.homeRefresh = `ratelimit:${waitSec}`;
        pushTimelineSessionToStore(sess);
        return;
      }

      const prevTopCursor = adapter.record.top_cursor || '';
      const prevRefsLen = adapter.record.entries?.__refs?.length || 0;
      const prevHeldSig = sess.relayHeldSig || '';
      const prevTopTs = Number(adapter.record.last_top_fetch_timestamp_ms) || 0;

      sess.homeRefresh = 'loading';
      pushTimelineSessionToStore(sess);
      syncNewPostsNotice(sess);
      let outcome = 'error';
      let didFullReset = false;
      let timer;
      try {
        const refresh = adapter.controller.fetchInitialOrTop({ requestContext: 'Refresh' });
        if (refresh && typeof refresh.then === 'function') {
          await Promise.race([refresh, new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('Home refresh timed out')), 15000);
          })]);
        }
        clearTimeout(timer);
        // Wait for Relay store commit (polling briefly until Relay record changes or 1.2s elapses)
        let latest = null;
        for (let i = 0; i < 10; i++) {
          await new Promise(resolve => setTimeout(resolve, i === 0 ? 120 : 120));
          if (!owns(sess, epoch) || activeTimelineCtx?.feedKey !== sess.feedKey) return;
          latest = relayTimelineFor(activeTimelineCtx.nativeSec);
          if (!latest || latest.id !== sess.relayId) break;
          const postCd = getTimelineCooldownUntil(sess.accountUid);
          if (postCd > Date.now()) {
            outcome = `ratelimit:${Math.max(5, Math.ceil((postCd - Date.now()) / 1000))}`;
            return;
          }
          const changed =
            (latest.record.top_cursor || '') !== prevTopCursor ||
            (latest.record.entries?.__refs?.length || 0) !== prevRefsLen ||
            Number(latest.record.last_top_fetch_timestamp_ms || 0) !== prevTopTs ||
            detectRelayTimelineReset(sess, latest) ||
            JSON.stringify([Boolean(latest.record.alert), Array.isArray(latest.record.held_entries?.__refs) ? latest.record.held_entries.__refs : []]) !== prevHeldSig;
          if (changed || (refresh && typeof refresh.then === 'function' && i >= 2)) break;
        }
        if (!latest || latest.id !== sess.relayId) return;
        if (detectRelayTimelineReset(sess, latest)) {
          resetTimelineSessionData(sess);
          const readOk = readRelayPage(sess, latest, '', { forceTop: false });
          if (readOk && sess.entries.length > 0) {
            didFullReset = true;
            outcome = '';
          } else {
            outcome = 'empty';
          }
        } else {
          const heldChanged = syncRelayHeldEntries(sess, latest);
          const readOk = readRelayPage(sess, latest, '', { forceTop: true });
          if (sess.pendingTopItems.length > 0) {
            outcome = '';
            // If the feed had previously reachedEnd and Relay now provides a fresh valid bottom cursor, re-enable pagination
            const freshBot = latest.record.bottom_cursor || '';
            if (sess.reachedEnd && freshBot && !freshBot.startsWith('0|') && !freshBot.startsWith('-1|') && latest.record.is_terminated_at_bottom !== true) {
              sess.bottomCursor = freshBot;
              sess.reachedEnd = false;
            }
          } else if (readOk || heldChanged) {
            outcome = 'empty';
          } else {
            outcome = 'error';
          }
        }
      } catch (_) {
        const postCd = getTimelineCooldownUntil(sess.accountUid);
        if (postCd > Date.now()) {
          outcome = `ratelimit:${Math.max(5, Math.ceil((postCd - Date.now()) / 1000))}`;
        }
      } finally {
        clearTimeout(timer);
        if (owns(sess, epoch) && activeTimelineCtx?.feedKey === sess.feedKey) {
          sess.homeRefresh = outcome;
          if (didFullReset) {
            syncNewPostsNotice(sess);
            view.setScrollToTopOnNextUpdate?.(true);
            pushTimelineSessionToStore(sess, { forceReplace: true });
            view.setScrollToTopOnNextUpdate?.(false);
          } else {
            if (!outcome) applyPendingTopItems(sess);
            pushTimelineSessionToStore(sess);
            syncNewPostsNotice(sess);
          }
        }
      }
    };

    const view = createVirtualMasonryView({
      store,
      layout,
      media,
      actions,
      translationCtrl,
      onRequestNextPage: (opts) => {
        if (activeMode === 'likes' && activeLikesCtx && activeLikesCtx.route) {
          fetchProfileLikesPage(activeLikesCtx.route, { reset: false });
        } else if (activeMode === 'timeline') {
          requestTimelineNextPage(opts);
        }
      },
      onRetry: () => {
        if (activeMode === 'likes' && activeLikesCtx && activeLikesCtx.route) {
          const il = state.inlineLikes;
          fetchProfileLikesPage(activeLikesCtx.route, { reset: il.items.length === 0 });
        } else if (activeMode === 'timeline') {
          requestTimelineNextPage({ fromUserClick: true });
        }
      },
      onCardImpression: reportHomeCardImpression,
      onCardLinger: reportHomeCardLinger,
      onRefreshFeed: () => {
        if (activeMode !== 'timeline' || !activeTimelineCtx) return;
        const sess = timelineSessions.get(activeTimelineCtx.feedKey);
        if (!sess || sess.homeRefresh === 'loading') return;
        if (sess.pendingTopItems.length) {
          applyPendingTopItems(sess);
          return;
        }
        if (sess.relayId && activeTimelineCtx.nativeSec?.isConnected) {
          const adapter = relayTimelineFor(activeTimelineCtx.nativeSec);
          if (adapter && adapter.id === sess.relayId && typeof adapter.controller?.fetchInitialOrTop === 'function') {
            refreshRelayHomeFeed(sess, adapter);
            return;
          }
        }
        if (activeTimelineCtx.nativeSec) {
          const ctrl = findClassicTimelineController(activeTimelineCtx.nativeSec);
          if (ctrl && typeof ctrl.onRefresh === 'function') {
            sess.reachedEnd = false;
            sess.emptyPages = 0;
            try {
              ctrl.onRefresh();
            } catch (_) {}
            view.scrollToTop();
            return;
          }
        }
        location.reload();
      },
    });

    const isSupportedFrontend = () => Boolean(document.querySelector('main, [data-testid="primaryColumn"]'));

    const isPageEnabled = (pageKey) => {
      const pages = state.config.masonryPages;
      if (!pages || typeof pages !== 'object') return true;
      return pages[pageKey] !== false;
    };

    const isActiveForLikes = () =>
      Boolean(
        isSupportedFrontend() &&
          state.config.enableMasonryFeed &&
          isPageEnabled('profile') &&
          isInlineLikesViewRequested()
      );

    const setMasonryEnabled = (nextEnabled) => {
      const val = Boolean(nextEnabled);
      if (Boolean(state.config.enableMasonryFeed) === val) return;
      state.config.enableMasonryFeed = val;
      saveConfig(state.config);
      onConfigChanged('enableMasonryFeed');
    };

    const pageKeyForGqlOp = (opName) => {
      if (!opName) return '';
      if (/^(?:HomeTimeline|HomeLatestTimeline(?:Query)?)$/i.test(opName)) return 'home';
      if (
        /^(?:UserOriginalsTimeline|UserTweets|UserRepliesTimeline|UserTweetsAndReplies|UserRepostsTimeline|UserHighlightsTweets|UserArticlesTweets|UserSuperFollowTweets|UserCreatorSubscriptionsTimeline|UserMedia|UserPhotoTimeline|UserVideoTimeline|UserLiveTimeline|Likes(?:Query)?)$/i.test(
          opName
        )
      ) {
        return 'profile';
      }
      if (/^(?:Bookmarks|BookmarkTimeline|BookmarkFolderTimeline)$/i.test(opName)) return 'bookmarks';
      if (/^(?:SearchTimeline|SearchByRawQuery)$/i.test(opName)) return 'search';
      if (/^(?:ListLatestTweetsTimeline|ListTimeline)$/i.test(opName)) return 'lists';
      if (
        /^(?:communityTimeline(?:Ranked|Media)?Query|communities(?:HomeRanked|Explore)Query|Community(?:Tweets|Media)Timeline(?:Ranked|Latest)?|RankedCommunityTweetsTimeline|Communities(?:Ranked|Explore)Timeline)$/i.test(
          opName
        )
      ) {
        return 'communities';
      }
      if (/^NotificationsTimeline$/i.test(opName)) return 'notifications';
      return '';
    };

    const opMatchesRoute = (opName, route) => {
      if (!opName || !route) return false;
      if (route.kind === 'home') {
        if (route.homeTab === 'for_you') return /^HomeTimeline$/i.test(opName);
        if (route.homeTab === 'following') return /^HomeLatestTimeline(?:Query)?$/i.test(opName);
        if (route.homeTab === 'pinned') {
          return /^(?:communityTimeline(?:Ranked|Media)?Query|Community(?:Tweets|Media)Timeline(?:Ranked|Latest)?|RankedCommunityTweetsTimeline|ListLatestTweetsTimeline|ListTimeline|HomeTimeline|HomeLatestTimeline(?:Query)?)$/i.test(
            opName
          );
        }
        return false;
      }
      if (route.kind === 'quotes') {
        return /^(?:SearchTimeline|SearchByRawQuery)$/i.test(opName);
      }
      if (route.kind === 'profile_media') {
        return /^(?:UserMedia|UserPhotoTimeline|UserVideoTimeline|UserLiveTimeline)$/i.test(opName);
      }
      if (route.kind === 'profile_posts') {
        return /^(?:UserOriginalsTimeline|UserTweets)$/i.test(opName);
      }
      if (route.kind === 'profile_replies') {
        return /^(?:UserRepliesTimeline|UserTweetsAndReplies)$/i.test(opName);
      }
      if (route.kind === 'profile_reposts') {
        return /^UserRepostsTimeline$/i.test(opName);
      }
      if (route.kind === 'profile_highlights') {
        return /^UserHighlightsTweets$/i.test(opName);
      }
      if (route.kind === 'profile_articles') {
        return /^UserArticlesTweets$/i.test(opName);
      }
      if (route.kind === 'profile_subs') {
        return /^(?:UserSuperFollowTweets|UserCreatorSubscriptionsTimeline)$/i.test(opName);
      }
      if (route.kind === 'history_likes') {
        return /^Likes(?:Query)?$/i.test(opName);
      }
      if (route.kind === 'bookmarks') {
        return /^(?:Bookmarks|BookmarkTimeline|BookmarkFolderTimeline)$/i.test(opName);
      }
      if (route.kind === 'search') {
        return /^(?:SearchTimeline|SearchByRawQuery)$/i.test(opName);
      }
      if (route.kind === 'lists') {
        return /^(?:ListLatestTweetsTimeline|ListTimeline)$/i.test(opName);
      }
      if (route.kind === 'communities') {
        return /^(?:communityTimeline(?:Ranked|Media)?Query|communities(?:HomeRanked|Explore)Query|Community(?:Tweets|Media)Timeline(?:Ranked|Latest)?|RankedCommunityTweetsTimeline|Communities(?:Ranked|Explore)Timeline)$/i.test(
          opName
        );
      }
      if (route.kind === 'notifications') {
        return /^NotificationsTimeline$/i.test(opName);
      }
      return false;
    };

    const wantsObserveGqlUrl = (urlStr) => {
      if (!state.config.enableMasonryFeed || !urlStr) return false;
      const m = urlStr.match(MASONRY_TIMELINE_GQL_RE);
      if (!m) return false;
      const route = resolveTimelineRoute();
      if (route && isPageEnabled(route.pageKey) && opMatchesRoute(m[1], route)) return true;
      const pk = pageKeyForGqlOp(m[1]);
      return Boolean(pk && isPageEnabled(pk));
    };

    const wantsObserveMutationUrl = (urlStr) => {
      if (!urlStr) return false;
      if (MASONRY_MUTE_REST_RE.test(urlStr)) {
        return Boolean(state.config.enableMasonryFeed || mutedAuthorIdsByAccount.size > 0);
      }
      if (!state.config.enableMasonryFeed) return false;
      if (timelineSessions.size === 0 && activeMode !== 'timeline' && activeMode !== 'likes') return false;
      return MASONRY_MUTATION_GQL_RE.test(urlStr);
    };
    const MASONRY_MUTE_REST_RE = /\/1\.1\/mutes\/users\/(create|destroy)\.json(?:[?#]|$)/i;

    const reconcileViewerAcrossSessions = (accountUid, tweetId, field, wanted) => {
      const tid = String(tweetId || '').trim();
      const uid = String(accountUid || '').trim();
      if (!/^\d+$/.test(tid) || !field || !viewerActions[field]) return;
      const countProp = viewerActions[field][0];
      if (!uid || store.getAccountUid() === uid) {
        const curV = store.getViewer(tid);
        if (curV) {
          const prevBool = Boolean(curV[field]);
          const nextCount =
            typeof curV[countProp] === 'number' && prevBool !== Boolean(wanted)
              ? Math.max(0, curV[countProp] + (wanted ? 1 : -1))
              : curV[countProp];
          store.reconcile({
            id: tid,
            [field]: Boolean(wanted),
            ...(typeof nextCount === 'number' ? { [countProp]: nextCount } : {}),
            advanceRevision: true,
          });
        }
      }
      for (const sess of timelineSessions.values()) {
        if (!sess || (uid && sess.accountUid && sess.accountUid !== uid)) continue;
        if (Array.isArray(sess.viewers)) {
          for (let i = 0; i < sess.viewers.length; i++) {
            const vw = sess.viewers[i];
            if (!vw || String(vw.id) !== tid) continue;
            const prevBool = Boolean(vw[field]);
            vw[field] = Boolean(wanted);
            if (typeof vw[countProp] === 'number' && prevBool !== Boolean(wanted)) {
              vw[countProp] = Math.max(0, vw[countProp] + (wanted ? 1 : -1));
            }
          }
        }
        // Remove unbookmarked posts from cached Bookmarks sessions & unliked posts from cached Likes sessions
        if (
          (field === 'bookmarked' && !wanted && sess.routeKind === 'bookmarks') ||
          (field === 'favorited' && !wanted && sess.routeKind === 'history_likes')
        ) {
          const removed = removeEntryIdsFromSession(sess, new Set([`tweet-${tid}`]));
          if (removed && activeMode === 'timeline' && activeTimelineCtx?.feedKey === sess.feedKey) {
            pushTimelineSessionToStore(sess, { forceReplace: true });
          }
        }
      }
    };

    const removeDeletedTweetAcrossSessions = (accountUid, tweetId) => {
      const tid = String(tweetId || '').trim();
      const uid = String(accountUid || '').trim();
      if (!/^\d+$/.test(tid)) return;
      deletedTweetIds.add(tid);
      for (const sess of timelineSessions.values()) {
        if (!sess || (uid && sess.accountUid && sess.accountUid !== uid)) continue;
        let changed = false;
        const twById = buildSessionTweetMap(sess);
        const nextEntries = [];
        for (let i = 0; i < sess.entries.length; i++) {
          const en = sess.entries[i];
          if (!en) continue;
          if (en.kind === 'thread' && Array.isArray(en.threadTweetIds) && en.threadTweetIds.includes(tid)) {
            const keptIds = en.threadTweetIds.filter((id) => String(id) !== tid);
            changed = true;
            if (keptIds.length === 0) continue;
            const rebuilt = rebuildPrunedThreadEntry(en, keptIds, twById);
            if (rebuilt) nextEntries.push(rebuilt);
            continue;
          }
          if (String(en.tweetId || '') === tid || String(en.retweetingTweetId || '') === tid) {
            changed = true;
            continue;
          }
          nextEntries.push(en);
        }
        if (changed) {
          sess.entries = nextEntries;
          if (sess.entryByKey instanceof Map) {
            sess.entryByKey.clear();
            for (let i = 0; i < nextEntries.length; i++) {
              if (nextEntries[i] && nextEntries[i].key) sess.entryByKey.set(nextEntries[i].key, nextEntries[i]);
            }
          }
          sess.orderVersion = (sess.orderVersion || 0) + 1;
          if (activeMode === 'timeline' && activeTimelineCtx?.feedKey === sess.feedKey) {
            pushTimelineSessionToStore(sess, { forceReplace: true });
            syncNewPostsNotice(sess);
          }
        }
      }
    };

    const observeMutationResponse = (urlStr, raw, sendBody, reqCtx = null) => {
      if (!wantsObserveMutationUrl(urlStr)) return;
      const muteMatch = urlStr.match(MASONRY_MUTE_REST_RE);
      const m = muteMatch ? null : urlStr.match(MASONRY_MUTATION_GQL_RE);
      const opName = muteMatch ? '' : (m ? m[1] : '');
      if (!muteMatch && !opName) return;
      const curUid = String(getLoggedInUserId() || '').trim();
      const curGen =
        typeof state !== 'undefined' && state && typeof state.accountSwitchGeneration === 'number'
          ? state.accountSwitchGeneration
          : 0;
      const hasReqCtx = Boolean(reqCtx && typeof reqCtx === 'object');
      const reqUid = hasReqCtx ? String(reqCtx.accountUid || '').trim() : '';
      const reqGen = hasReqCtx && typeof reqCtx.accountGen === 'number' ? reqCtx.accountGen : null;
      if (hasReqCtx) {
        if (!reqUid || !curUid || reqUid !== curUid) return;
        if (reqGen !== null && reqGen !== curGen) return;
      } else if (!curUid) {
        return;
      }
      const uid = reqUid || curUid;
      if (typeof isWriteAccountStillActive === 'function' && !isWriteAccountStillActive(uid, reqGen !== null ? reqGen : curGen)) {
        return;
      }
      let json = null;
      try {
        json = typeof raw === 'string' ? JSON.parse(raw) : clonePageDataToSandbox(raw);
      } catch (_) {
        return;
      }
      if (!json || typeof json !== 'object') return;
      if (muteMatch) {
        if (hasGraphqlErrors(json)) return;
        const targetUid = String(
          json.id_str ||
            json.id ||
            (typeof extractTargetUserIdFromRequest === 'function'
              ? extractTargetUserIdFromRequest(urlStr, sendBody || '')
              : '') ||
            ''
        ).trim();
        if (!targetUid) return;
        if (muteMatch[1].toLowerCase() === 'destroy') {
          unmarkAuthorMuted(uid, targetUid);
        } else {
          markAuthorMuted(uid, targetUid);
        }
        return;
      }
      const parsedVars = parseGqlRequestVariables(urlStr, sendBody);
      const vars = parsedVars || {};

      if (/^CreateTweet$/i.test(opName)) {
        if (hasGraphqlErrors(json)) return;
        const rawTw =
          json?.data?.create_tweet?.tweet_results?.result ||
          json?.data?.create_tweet?.tweet_result?.result ||
          json?.data?.createTweet?.tweet_results?.result ||
          null;
        if (!rawTw || typeof rawTw !== 'object') return;
        const model = parseSingleTweetModel(rawTw, 0);
        if (!model || !model.tweetId) return;
        const authorUid = String(model.authorUid || '').trim();
        if (!authorUid || authorUid !== uid) return;
        const hasVars = Boolean(parsedVars && typeof parsedVars === 'object' && Object.keys(parsedVars).length > 0);
        const rawLegacy = rawTw.legacy || rawTw.tweet?.legacy || null;
        const hasReplyToUserRes = Boolean(rawTw.reply_to_user_results?.result || rawTw.tweet?.reply_to_user_results?.result);
        const isReplyFromResponse = Boolean(
          model.inReplyToScreenName ||
            hasReplyToUserRes ||
            (rawLegacy &&
              (rawLegacy.in_reply_to_status_id_str ||
                rawLegacy.in_reply_to_status_id ||
                rawLegacy.in_reply_to_user_id_str ||
                rawLegacy.in_reply_to_screen_name))
        );
        const isReplyToOther = Boolean((vars.reply && vars.reply.in_reply_to_tweet_id) || isReplyFromResponse);
        if (isReplyToOther) return;
        if (!hasVars && !rawLegacy) return;
        const createdId = String(model.tweetId);
        markRecentCreatedTweetId(createdId);
        if (activeMode === 'timeline' && activeTimelineCtx) {
          const r = activeTimelineCtx.route;
          const ownHandle = String(getLoggedInHandle() || '').toLowerCase();
          const isHomeTarget = r && r.kind === 'home' && (r.homeTab === 'for_you' || r.homeTab === 'following');
          const isOwnProfileTarget =
            r && r.kind === 'profile_posts' && ownHandle && String(r.handle || '').toLowerCase() === ownHandle;
          if (isHomeTarget || isOwnProfileTarget) {
            const sess = timelineSessions.get(activeTimelineCtx.feedKey);
            if (sess && (!sess.accountUid || sess.accountUid === uid) && !sess.seenIds.has(createdId)) {
              const norm = normalizeLegacyTweetToMasonry(model, `tl:${sess.feedKey}`);
              if (norm && norm.entry) {
                norm.entry.nativeEntryId = `tweet-${createdId}`;
                sess.seenIds.add(createdId);
                insertBatch(sess, [norm]);
                sess.emptyAfterDismiss = false;
                sess.updatedAt = Date.now();
                pushTimelineSessionToStore(sess);
              }
            }
          }
        }
        return;
      }

      if (/^(?:DeleteTweet|deleteTweetMutation)$/i.test(opName)) {
        if (hasGraphqlErrors(json)) return;
        const tid = String(vars.tweet_id || vars.tweetId || '');
        if (tid) removeDeletedTweetAcrossSessions(uid, tid);
        return;
      }

      let field = '';
      let wanted = false;
      if (/^(?:FavoriteTweet|favoriteTweet)$/i.test(opName)) {
        field = 'favorited';
        wanted = true;
      } else if (/^(?:UnfavoriteTweet|unfavoriteTweet|likeButtonControlUnfavoriteMutation)$/i.test(opName)) {
        field = 'favorited';
        wanted = false;
      } else if (/^(?:CreateRetweet|createRetweet)$/i.test(opName)) {
        field = 'retweeted';
        wanted = true;
      } else if (/^(?:DeleteRetweet|deleteRetweet|retweetButtonUnretweetMutation)$/i.test(opName)) {
        field = 'retweeted';
        wanted = false;
      } else if (/^(?:CreateBookmark|createBookmark|BookmarkAdd)$/i.test(opName)) {
        field = 'bookmarked';
        wanted = true;
      } else if (/^(?:DeleteBookmark|deleteBookmark|BookmarkDelete)$/i.test(opName)) {
        field = 'bookmarked';
        wanted = false;
      }
      if (!field) return;
      if (hasGraphqlErrors(json) && !isIdempotentViewerError(json, field, wanted)) return;
      const tid = String(vars.tweet_id || vars.source_tweet_id || vars.tweetId || '');
      if (tid) reconcileViewerAcrossSessions(uid, tid, field, wanted);
    };

    const tickets = new Map();
    let generation = 0;
    let requestFeedKey = '';
    // X can start the destination request before the route or tab observer
    // retires the previous view. Advance once per transition, in either order.
    const invalidateRequests = (nextFeedKey = '') => {
      if (nextFeedKey && nextFeedKey === requestFeedKey) return;
      requestFeedKey = nextFeedKey;
      generation++;
      tickets.clear();
      for (const session of timelineSessions.values()) {
        session.loading = false;
        session.nativePendingUntil = 0;
        session.homeRefresh = '';
      }
    };
    const beginRequest = (url, body) => {
      try {
        let route = resolveTimelineRoute();
        const op = url.match(MASONRY_TIMELINE_GQL_RE)?.[1];
        if (!route?.accountUid || !isPageEnabled(route.pageKey)) return null;
        // During cross-shell pendingHomeTab, infer exact Home feed from unambiguous Home GraphQL op
        // so early responses are captured cleanly into the destination session before Home DOM mounts.
        if (route.pending && route.kind === 'home') {
          if (/^HomeTimeline$/i.test(op || '')) {
            route = {
              ...route,
              pending: false,
              homeTab: 'for_you',
              expectedTimelineId: 'home-graphQL',
              feedKey: `home:for_you:${route.accountUid}`,
            };
          } else if (/^HomeLatestTimeline(?:Query)?$/i.test(op || '')) {
            route = {
              ...route,
              pending: false,
              homeTab: 'following',
              expectedTimelineId: 'home-graphQL-latest',
              feedKey: `home:following:${route.accountUid}`,
            };
          } else {
            return null;
          }
        }
        if (!opMatchesRoute(op, route)) return null;
        const vars = parseGqlRequestVariables(url, body) || {};
        if (route.kind === 'lists' && vars.listId && String(vars.listId) !== route.listId) return null;
        if (route.kind === 'search' && vars.rawQuery && vars.rawQuery !== route.query) return null;
        if (route.kind === 'communities' && route.communityId && vars.communityId && String(vars.communityId) !== route.communityId) return null;
        const pinnedEntityId =
          route.kind === 'home' && route.homeTab === 'pinned'
            ? String(vars.communityId || vars.listId || '')
            : '';
        if (pinnedEntityId) {
          const existingPinned = timelineSessions.get(route.feedKey);
          if (existingPinned && existingPinned.pinnedEntityId && existingPinned.pinnedEntityId !== pinnedEntityId) {
            return null;
          }
          for (const [otherKey, otherSess] of timelineSessions.entries()) {
            if (otherKey !== route.feedKey && otherSess && otherSess.pinnedEntityId === pinnedEntityId) {
              return null;
            }
          }
        }
        invalidateRequests(route.feedKey);
        const session = getOrCreateTimelineSession(route.feedKey, route.accountUid, route);
        if (pinnedEntityId && !session.pinnedEntityId) session.pinnedEntityId = pinnedEntityId;
        const cursor = vars.cursor || '';
        const top = session.knownTopCursors.has(cursor) || /^(poll|ptr)$/i.test(vars.requestContext);
        const lane = top ? 'top' : cursor ? 'bottom' : 'initial';
        const ticket = { session, generation, cursor, lane, viewerRevision: store.revision() };
        tickets.set(lane, ticket);
        return ticket;
      } catch (_) { return null; }
    };
    const owns = (session, epoch) => {
      if (
        generation !== epoch ||
        timelineSessions.get(session.feedKey) !== session ||
        String(getLoggedInUserId()) !== session.accountUid
      ) {
        return false;
      }
      const cur = resolveTimelineRoute();
      if (!cur) return false;
      if (cur.pending && cur.kind === 'home' && session.routeKind === 'home') return true;
      return cur.feedKey === session.feedKey;
    };
    const validTicket = ticket => Boolean(ticket && tickets.get(ticket.lane) === ticket &&
      owns(ticket.session, ticket.generation) &&
      (ticket.lane !== 'bottom' || !ticket.session.bottomCursor || ticket.cursor === ticket.session.bottomCursor));

    const onTimelineNetworkStatus = (ticket, status, cooldownUntil, errMsg) => {
      if (!validTicket(ticket) || ticket.lane === 'top') return;
      if (activeMode !== 'timeline' || !activeTimelineCtx) return;
      const sess = timelineSessions.get(activeTimelineCtx.feedKey);
      if (sess !== ticket.session || sess.homeRefresh === 'loading' || (sess.loading && ticket.lane === 'initial')) return;
      if (cooldownUntil > Date.now()) {
        const waitSec = Math.max(5, Math.ceil((cooldownUntil - Date.now()) / 1000));
        sess.loading = false;
        sess.nativePendingUntil = 0;
        sess.error = t('likes_rl_err', { sec: waitSec });
        pushTimelineSessionToStore(sess);
      } else if (status >= 400 && sess.loading) {
        sess.loading = false;
        sess.nativePendingUntil = 0;
        sess.error = errMsg || t('likes_net_err');
        pushTimelineSessionToStore(sess);
      }
    };

    const observeGqlResponse = (urlStr, raw, sendBody, method, routeHref, ticket) => {
      if (!wantsObserveGqlUrl(urlStr)) return;
      const isXwebDom = Boolean(document.querySelector('main section li[data-index]') || isNewXWebFrontend());
      if (isXwebDom) {
        if (validTicket(ticket)) {
          const page = parseMasonryTimelinePayload(raw, 'relay');
          for (const item of page?.items || []) {
            translationCtrl.seedFromParsedItem(item);
            for (const viewer of item.extraViewers || [item.viewer]) {
              if (viewer && ticket.session.seenIds.has(viewer.id) && store.getAccountUid() === ticket.session.accountUid) {
                store.reconcile({ ...viewer, revision: ticket.viewerRevision });
              }
            }
          }
          // Wait for Relay to commit, including held entries and merged media modules.
          setTimeout(() => { if (validTicket(ticket)) syncTimelinePage(); }, 80);
        } else if (
          activeMode === 'timeline' &&
          activeTimelineCtx?.route?.kind === 'home' &&
          /\/(?:HomeTimeline|HomeLatestTimeline(?:Query)?)(?:[/?#]|$)/i.test(urlStr)
        ) {
          // Native background Home poll on x-web may not carry a matching ticket; still sync held_entries.
          setTimeout(() => pollActiveRelayHomeIfStale({ allowNetwork: false }), 120);
        }
        return;
      }
      if (!validTicket(ticket)) return;
      const liveUid = String(getLoggedInUserId() || '');

      const opMatch = urlStr.match(MASONRY_TIMELINE_GQL_RE);
      const opName = opMatch ? opMatch[1] : '';
      if (!opName) return;

      const effObsLoc = getEffectiveMasonryLocation();
      let reqPath = effObsLoc.pathname;
      let reqSearch = effObsLoc.search;
      if (routeHref) {
        try {
          const u = new URL(routeHref, location.origin);
          if (!MASONRY_OVERLAY_ROUTE_RE.test(u.pathname)) {
            reqPath = u.pathname;
            reqSearch = u.search;
          }
        } catch (_) {}
      }

      const vars = parseGqlRequestVariables(urlStr, sendBody) || {};
      const reqCursor = typeof vars.cursor === 'string' ? vars.cursor : '';
      const reqContext = String(vars.requestContext || '').toLowerCase();
      const reqMethod = String(method || 'GET').toUpperCase();
      let feedKey = '';
      let routeMeta = null;

      if (/^HomeTimeline$/i.test(opName)) {
        feedKey = `home:for_you:${liveUid}`;
        routeMeta = {
          kind: 'home',
          pageKey: 'home',
          homeTab: 'for_you',
          expectedTimelineId: 'home-graphQL',
          capabilities: { nativePagination: true, directPagination: false },
        };
      } else if (/^HomeLatestTimeline(?:Query)?$/i.test(opName)) {
        feedKey = `home:following:${liveUid}`;
        routeMeta = {
          kind: 'home',
          pageKey: 'home',
          homeTab: 'following',
          expectedTimelineId: 'home-graphQL-latest',
          capabilities: { nativePagination: true, directPagination: false },
        };
      } else if (/^(?:UserMedia|UserPhotoTimeline|UserVideoTimeline|UserLiveTimeline)$/i.test(opName)) {
        const m = reqPath.match(/^\/([A-Za-z0-9_]{1,20})\/media\/?$/i);
        if (!m) return;
        const handle = m[1];
        let fp = '';
        try {
          fp = String(new URLSearchParams(reqSearch).get('filter') || '').trim().toLowerCase();
        } catch (_) {}
        const subFilter =
          fp === 'photo' ? 'photos' : fp === 'video' ? 'videos' : fp === 'live' ? 'live' : 'default';
        feedKey = `profile_media:${handle.toLowerCase()}:${subFilter}:${liveUid}`;
        routeMeta = {
          kind: 'profile_media',
          pageKey: 'profile',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^(?:UserOriginalsTimeline|UserTweets)$/i.test(opName)) {
        const m = reqPath.match(/^\/([A-Za-z0-9_]{1,20})(?:\/(all))?\/?$/i);
        if (!m || RESERVED_X_ROOTS.has(m[1].toLowerCase())) return;
        feedKey = `profile_posts:${m[1].toLowerCase()}:${(m[2] || 'posts').toLowerCase()}:${liveUid}`;
        routeMeta = {
          kind: 'profile_posts',
          pageKey: 'profile',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^(?:UserRepliesTimeline|UserTweetsAndReplies)$/i.test(opName)) {
        const m = reqPath.match(/^\/([A-Za-z0-9_]{1,20})\/with_replies\/?$/i);
        if (!m || RESERVED_X_ROOTS.has(m[1].toLowerCase())) return;
        feedKey = `profile_replies:${m[1].toLowerCase()}:${liveUid}`;
        routeMeta = {
          kind: 'profile_replies',
          pageKey: 'profile',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^UserRepostsTimeline$/i.test(opName)) {
        const m = reqPath.match(/^\/([A-Za-z0-9_]{1,20})\/(?:reposts|retweets)\/?$/i);
        if (!m || RESERVED_X_ROOTS.has(m[1].toLowerCase())) return;
        feedKey = `profile_reposts:${m[1].toLowerCase()}:${liveUid}`;
        routeMeta = {
          kind: 'profile_reposts',
          pageKey: 'profile',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^UserHighlightsTweets$/i.test(opName)) {
        const m = reqPath.match(/^\/([A-Za-z0-9_]{1,20})\/highlights\/?$/i);
        if (!m || RESERVED_X_ROOTS.has(m[1].toLowerCase())) return;
        feedKey = `profile_highlights:${m[1].toLowerCase()}:${liveUid}`;
        routeMeta = {
          kind: 'profile_highlights',
          pageKey: 'profile',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^UserArticlesTweets$/i.test(opName)) {
        const m = reqPath.match(/^\/([A-Za-z0-9_]{1,20})\/articles\/?$/i);
        if (!m || RESERVED_X_ROOTS.has(m[1].toLowerCase())) return;
        feedKey = `profile_articles:${m[1].toLowerCase()}:${liveUid}`;
        routeMeta = {
          kind: 'profile_articles',
          pageKey: 'profile',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^(?:UserSuperFollowTweets|UserCreatorSubscriptionsTimeline)$/i.test(opName)) {
        const m = reqPath.match(/^\/([A-Za-z0-9_]{1,20})\/(?:subs|superfollows)\/?$/i);
        if (!m || RESERVED_X_ROOTS.has(m[1].toLowerCase())) return;
        feedKey = `profile_subs:${m[1].toLowerCase()}:${liveUid}`;
        routeMeta = {
          kind: 'profile_subs',
          pageKey: 'profile',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^(?:Bookmarks|BookmarkTimeline|BookmarkFolderTimeline)$/i.test(opName)) {
        const fm = reqPath.match(/^\/i\/bookmarks\/([A-Za-z0-9_-]+)\/?$/i);
        feedKey = fm ? `bookmarks:folder:${fm[1]}:${liveUid}` : `bookmarks:${liveUid}`;
        routeMeta = {
          kind: 'bookmarks',
          pageKey: 'bookmarks',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^Likes(?:Query)?$/i.test(opName)) {
        if (/^\/i\/history\/likes\/?$/i.test(reqPath)) {
          feedKey = `history_likes:${liveUid}`;
        } else {
          const lm = reqPath.match(/^\/([A-Za-z0-9_]{1,20})\/likes\/?$/i);
          if (!lm || RESERVED_X_ROOTS.has(lm[1].toLowerCase())) return;
          feedKey = `profile_likes:${lm[1].toLowerCase()}:${liveUid}`;
        }
        routeMeta = {
          kind: 'history_likes',
          pageKey: 'profile',
          capabilities: { nativePagination: true, directPagination: true },
        };
      } else if (/^(?:SearchTimeline|SearchByRawQuery)$/i.test(opName)) {
        const qm = reqPath.match(/^\/([A-Za-z0-9_]{1,20})\/status\/(\d+)\/quotes\/?$/i);
        if (qm) {
          feedKey = `quotes:${qm[2]}:${liveUid}`;
          routeMeta = {
            kind: 'quotes',
            pageKey: 'quotes',
            capabilities: { nativePagination: true, directPagination: false },
          };
        } else {
          const product = normalizeSearchProduct(
            vars.product || (() => {
              try {
                return new URLSearchParams(reqSearch).get('f');
              } catch (_) {
                return '';
              }
            })()
          );
          if (!product) return; // Ignore People / Lists search tabs
          const rawQuery =
            (typeof vars.rawQuery === 'string' && vars.rawQuery) ||
            (() => {
              try {
                return String(new URLSearchParams(reqSearch).get('q') || '');
              } catch (_) {
                return '';
              }
            })();
          if (!rawQuery) return;
          feedKey = buildSearchFeedKey(rawQuery, product, reqSearch, liveUid);
          routeMeta = {
            kind: 'search',
            pageKey: 'search',
            capabilities: { nativePagination: true, directPagination: false },
          };
        }
      } else if (/^(?:ListLatestTweetsTimeline|ListTimeline)$/i.test(opName)) {
        if (/^\/home\/?$/i.test(reqPath) && /^home:pinned:/i.test(ticket.session.feedKey)) {
          feedKey = ticket.session.feedKey;
          routeMeta = {
            kind: 'home',
            pageKey: 'home',
            homeTab: 'pinned',
            capabilities: { nativePagination: true, directPagination: false },
          };
        } else {
          const listId =
            (vars.listId && String(vars.listId)) ||
            (() => {
              const lm = reqPath.match(/^\/i\/lists\/(\d+)\/?$/i);
              return lm ? lm[1] : '';
            })();
          if (!listId) return;
          feedKey = `list:${listId}:${liveUid}`;
          routeMeta = {
            kind: 'lists',
            pageKey: 'lists',
            capabilities: { nativePagination: true, directPagination: true },
          };
        }
      } else if (
        /^(?:communityTimeline(?:Ranked|Media)?Query|communities(?:HomeRanked|Explore)Query|Community(?:Tweets|Media)Timeline(?:Ranked|Latest)?|RankedCommunityTweetsTimeline|Communities(?:Ranked|Explore)Timeline)$/i.test(
          opName
        )
      ) {
        if (/^\/home\/?$/i.test(reqPath) && /^home:pinned:/i.test(ticket.session.feedKey)) {
          feedKey = ticket.session.feedKey;
          routeMeta = {
            kind: 'home',
            pageKey: 'home',
            homeTab: 'pinned',
            capabilities: { nativePagination: true, directPagination: false },
          };
        } else {
          const cm = reqPath.match(/^\/i\/communities\/(\d+)(?:\/(latest|media))?\/?$/i);
          if (cm) {
            const commPrefix = `community:${cm[1]}:`;
            feedKey = cm[2]
              ? `${commPrefix}${cm[2].toLowerCase()}:${liveUid}`
              : ticket.session.feedKey.startsWith(commPrefix)
                ? ticket.session.feedKey
                : `${commPrefix}top:${liveUid}`;
          } else {
            const cm2 = reqPath.match(/^\/(?:i|[A-Za-z0-9_]{1,20})\/communities(?:\/(explore))?\/?$/i);
            if (!cm2) return;
            feedKey = `communities:${cm2[1] ? 'explore' : 'home'}:${liveUid}`;
          }
          routeMeta = {
            kind: 'communities',
            pageKey: 'communities',
            capabilities: { nativePagination: true, directPagination: false },
          };
        }
      } else if (/^NotificationsTimeline$/i.test(opName)) {
        if (!/^\/notifications\/mentions\/?$/i.test(reqPath)) return;
        feedKey = `notifications:mentions:${liveUid}`;
        routeMeta = {
          kind: 'notifications',
          pageKey: 'notifications',
          capabilities: { nativePagination: true, directPagination: false },
        };
      }

      if (!feedKey || ticket.session.feedKey !== feedKey) return;
      const sess = getOrCreateTimelineSession(feedKey, liveUid, routeMeta);
      const parsed = parseMasonryTimelinePayload(raw, `tl:${sess.feedKey}`);
      if (!parsed) return;

      const isClearCacheReplace = Boolean(parsed.hasClearCache && parsed.items.length > 0);
      if (isClearCacheReplace) {
        resetTimelineSessionData(sess);
      }

      // Distinguish Top polling (cursorType: Top / GET refresh / ptr) from Bottom pagination
      // so background Home top polls never pollute the bottom tail or cause mid-reading jumps.
      const isKnownTopCursor = Boolean(
        !isClearCacheReplace &&
          reqCursor &&
          (reqCursor === sess.topCursor || sess.knownTopCursors.has(reqCursor))
      );
      const isKnownBottomCursor = Boolean(
        !isClearCacheReplace &&
          reqCursor &&
          (reqCursor === sess.bottomCursor || sess.knownBottomCursors.has(reqCursor))
      );
      let isNewerSortOrder = false;
      if (!isClearCacheReplace && sess.entries.length > 0 && parsed.items.length > 0 && !isKnownBottomCursor) {
        const existingTopEntry = sess.entries.find((e) => e && !e.pinned) || sess.entries[0];
        const incomingFirst = parsed.items.find((it) => it && it.entry && !it.entry.pinned);
        if (existingTopEntry && incomingFirst && incomingFirst.entry) {
          isNewerSortOrder = compareSortIndexDesc(incomingFirst.entry.sortIndex, existingTopEntry.sortIndex) > 0;
        }
      }
      const isHomeOp = /^(?:HomeTimeline|HomeLatestTimeline(?:Query)?)$/i.test(opName);
      const isActiveBottomFetch = Boolean(
        sess.nativePendingUntil > Date.now() &&
          !isKnownTopCursor &&
          reqContext !== 'ptr' &&
          reqContext !== 'poll' &&
          (!isHomeOp || reqMethod === 'POST')
      );
      const isTopPoll = !isClearCacheReplace && (ticket.lane === 'top' || Boolean(
        sess.entries.length > 0 &&
          !isActiveBottomFetch &&
          (isKnownTopCursor ||
            (isHomeOp && !isKnownBottomCursor && (reqContext === 'ptr' || reqContext === 'poll')) ||
            (isHomeOp && reqCursor && !isKnownBottomCursor && reqMethod === 'GET') ||
            (isHomeOp && !isKnownBottomCursor && isNewerSortOrder))
      ));

      if (!isTopPoll) {
        sess.lastReqMeta = { url: urlStr, method: reqMethod, opName, sendBody: typeof sendBody === 'string' ? sendBody : '' };
      }
      const prevCursor = sess.bottomCursor;
      const added = ingestParsedPayload(sess, parsed, isClearCacheReplace ? '' : reqCursor, {
        isTopPoll,
        viewerRevision: ticket.viewerRevision,
      });
      if (!activeTimelineCtx || activeTimelineCtx.feedKey !== feedKey) {
        setTimeout(() => { if (owns(sess, ticket.generation)) syncTimelinePage(); }, 40);
      }

      if (activeMode === 'timeline' && activeTimelineCtx && activeTimelineCtx.feedKey === feedKey) {
        const hadTopPollRemoval = Boolean(isTopPoll && sess._pendingForceReplace);
        if (sess._pendingForceReplace) sess._pendingForceReplace = false;
        if (!isTopPoll || hadTopPollRemoval) {
          const hadTransition = Boolean(scrollTransition && scrollTransition.targetFeedKey === feedKey);
          if (hadTransition) view.setPreserveSidebarOnReplace(scrollTransition.sameShell);
          if (isClearCacheReplace && !hadTransition) view.setScrollToTopOnNextUpdate?.(true);
          pushTimelineSessionToStore(sess, { forceReplace: isClearCacheReplace || hadTopPollRemoval });
          if (isClearCacheReplace && !hadTransition) {
            view.setScrollToTopOnNextUpdate?.(false);
            if (!view.isMounted()) {
              const sc = resolveMasonryScrollerEl();
              if (sc) sc.scrollTop = 0;
            }
          }
          if (hadTransition) {
            view.setPreserveSidebarOnReplace(false);
            if (sess.entries.length > 0) {
              applyScrollTransitionOnContentReady(feedKey, {
                anchor: sess.savedAnchor || null,
                headerTop: sess.savedHeaderScrollTop,
              });
            }
          }
        }
        syncNewPostsNotice(sess);
        // Auto-chain next page if a non-terminal bottom page yielded 0 visible items (e.g. ads/tombstones)
        if (
          !isTopPoll &&
          reqCursor &&
          added === 0 &&
          !sess.reachedEnd &&
          sess.bottomCursor &&
          sess.bottomCursor !== prevCursor &&
          sess.emptyPages < 5
        ) {
          setTimeout(() => {
            if (owns(sess, ticket.generation) && activeTimelineCtx?.feedKey === feedKey) {
              requestTimelineNextPage({ fromUserClick: false });
            }
          }, 260);
        }
      } else if ((isHomeOp || sess.routeKind === 'home') && /^\/home\/?$/i.test(location.pathname)) {
        // After a tab switch on /home (For You / Following / pinned tabs), X may mount the new <section>
        // right when the GraphQL query resolves; re-sync immediately on next frames.
        setTimeout(() => {
          if (/^\/home\/?$/i.test(location.pathname)) syncTimelinePage(null);
        }, 40);
        setTimeout(() => {
          if (/^\/home\/?$/i.test(location.pathname)) syncTimelinePage(null);
        }, 240);
      }
    };

    const clearScrollTransition = ({ keepFloor = false } = {}) => {
      if (scrollTransition) {
        if (scrollTransition.raf1) cancelAnimationFrame(scrollTransition.raf1);
        if (scrollTransition.raf2) cancelAnimationFrame(scrollTransition.raf2);
        if (scrollTransition.settleTimer) clearTimeout(scrollTransition.settleTimer);
        if (scrollTransition.detachUserListeners) scrollTransition.detachUserListeners();
        scrollTransition = null;
      }
      if (!keepFloor) view.clearTransitionFloor();
    };

    const getActiveShellContext = () => {
      const metrics = view.isMounted() ? view.getScrollMetrics() : null;
      if (activeMode === 'timeline' && activeTimelineCtx) {
        const route = activeTimelineCtx.route;
        return {
          shellKey: (route && (route.shellKey || buildMasonryShellKey(route))) || '',
          feedKey: activeTimelineCtx.feedKey || '',
          accountUid: (route && route.accountUid) || String(getLoggedInUserId() || ''),
          metrics,
        };
      }
      if (activeMode === 'likes' && activeLikesCtx) {
        const handle = activeLikesCtx.route ? activeLikesCtx.route.handle : '';
        const uid = String(state.inlineLikes.accountUid || getLoggedInUserId() || '');
        return {
          shellKey: buildMasonryShellKey({ kind: 'likes', handle, accountUid: uid }),
          feedKey: `likes:${handle}:${uid}`,
          accountUid: uid,
          metrics,
        };
      }
      return null;
    };

    const captureShellHandoff = () => {
      saveCurrentAnchor();
      const ctx = getActiveShellContext();
      if (ctx && ctx.shellKey && ctx.metrics) {
        pendingShellHandoff = { ...ctx, ts: Date.now() };
      }
    };

    const consumeFreshShellHandoff = () => {
      const h = pendingShellHandoff;
      pendingShellHandoff = null;
      if (!h || Date.now() - h.ts > 2500) return null;
      return h;
    };

    const startScrollTransition = ({
      sourceCtx,
      targetShellKey,
      targetFeedKey,
      accountUid,
      destinationAnchor = null,
      destinationHeaderTop = null,
    }) => {
      clearScrollTransition({ keepFloor: true });
      const epoch = ++scrollTransitionEpoch;
      const src = sourceCtx || consumeFreshShellHandoff();
      const sameShell = Boolean(
        src &&
          src.accountUid === accountUid &&
          isSameShellSwitch(src.shellKey, targetShellKey, src.feedKey, targetFeedKey)
      );
      const srcMetrics = (src && src.metrics) || (view.isMounted() ? view.getScrollMetrics() : null) || {
        scrollTop: 0,
        stageOffsetTop: 0,
        stickyInset: 53,
        viewportHeight: window.innerHeight || 840,
      };
      const plan = computeSubTabTargetScroll({
        sameShell,
        sourceScrollTop: srcMetrics.scrollTop,
        sourceStageOffsetTop: srcMetrics.stageOffsetTop,
        sourceStickyInset: srcMetrics.stickyInset,
        targetStageOffsetTop: srcMetrics.stageOffsetTop,
        targetStickyInset: srcMetrics.stickyInset,
        hasSavedAnchor: Boolean(destinationAnchor),
        savedHeaderScrollTop: destinationHeaderTop,
      });

      const targetTop = plan.top !== null ? plan.top : srcMetrics.scrollTop;
      const requiredFloor = sameShell
        ? Math.max(0, targetTop + (srcMetrics.viewportHeight || window.innerHeight || 840) - srcMetrics.stageOffsetTop + 64)
        : 0;

      const onUserInput = () => {
        if (!scrollTransition || scrollTransition.epoch !== epoch) return;
        scrollTransition.userInterrupted = true;
        clearScrollTransition();
      };
      const onKeyDown = (e) => {
        if (!e) return;
        if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) {
          onUserInput();
        }
      };
      const attachUserListeners = () => {
        const sc = resolveMasonryScrollerEl();
        const opts = { passive: true, capture: true };
        window.addEventListener('wheel', onUserInput, opts);
        window.addEventListener('touchmove', onUserInput, opts);
        window.addEventListener('keydown', onKeyDown, true);
        if (sc) sc.addEventListener('pointerdown', onUserInput, opts);
        return () => {
          window.removeEventListener('wheel', onUserInput, opts);
          window.removeEventListener('touchmove', onUserInput, opts);
          window.removeEventListener('keydown', onKeyDown, true);
          if (sc) sc.removeEventListener('pointerdown', onUserInput, opts);
        };
      };

      scrollTransition = {
        epoch,
        accountUid,
        sourceShellKey: (src && src.shellKey) || '',
        targetShellKey,
        sourceFeedKey: (src && src.feedKey) || '',
        targetFeedKey,
        sameShell,
        sourceMetrics: srcMetrics,
        destinationAnchor,
        destinationHeaderTop,
        targetTop,
        userInterrupted: false,
        raf1: 0,
        raf2: 0,
        settleTimer: 0,
        detachUserListeners: attachUserListeners(),
      };

      if (requiredFloor > 0) {
        view.setTransitionFloor(requiredFloor);
      } else {
        view.clearTransitionFloor();
      }
      return scrollTransition;
    };

    const applyScrollTransitionOnContentReady = (targetFeedKey, { anchor = null, headerTop = null } = {}) => {
      const tr = scrollTransition;
      if (!tr || tr.userInterrupted || tr.targetFeedKey !== targetFeedKey) return false;
      const epoch = tr.epoch;
      const applyOnce = () => {
        if (!scrollTransition || scrollTransition.epoch !== epoch || scrollTransition.userInterrupted) return false;
        if (!view.isMounted()) return false;
        const curMetrics = view.getScrollMetrics();
        if (!curMetrics) return false;
        const effAnchor = anchor || scrollTransition.destinationAnchor;
        if (effAnchor && view.restoreAnchor(effAnchor)) {
          return true;
        }
        const plan = computeSubTabTargetScroll({
          sameShell: scrollTransition.sameShell,
          sourceScrollTop: scrollTransition.sourceMetrics.scrollTop,
          sourceStageOffsetTop: scrollTransition.sourceMetrics.stageOffsetTop,
          sourceStickyInset: scrollTransition.sourceMetrics.stickyInset,
          targetStageOffsetTop: curMetrics.stageOffsetTop,
          targetStickyInset: curMetrics.stickyInset,
          hasSavedAnchor: false,
          savedHeaderScrollTop: headerTop !== null ? headerTop : scrollTransition.destinationHeaderTop,
        });
        const dstTop = Math.max(0, Number(plan.top) || 0);
        if (scrollTransition.sameShell && dstTop > 0) {
          const floor = Math.max(0, dstTop + curMetrics.viewportHeight - curMetrics.stageOffsetTop + 64);
          view.setTransitionFloor(floor);
        }
        view.setScrollTop(dstTop);
        return true;
      };

      // Coalesce repeated content-ready calls within the same navigation epoch into one clean rAF pipeline.
      if (tr.raf1) {
        cancelAnimationFrame(tr.raf1);
        tr.raf1 = 0;
      }
      if (tr.raf2) {
        cancelAnimationFrame(tr.raf2);
        tr.raf2 = 0;
      }
      if (tr.settleTimer) {
        clearTimeout(tr.settleTimer);
        tr.settleTimer = 0;
      }
      applyOnce();
      tr.raf1 = requestAnimationFrame(() => {
        if (!scrollTransition || scrollTransition.epoch !== epoch || scrollTransition.userInterrupted) return;
        scrollTransition.raf1 = 0;
        view.reflowLayout({ reason: 'restore', force: false, preserveAnchor: false });
        applyOnce();
        scrollTransition.raf2 = requestAnimationFrame(() => {
          if (!scrollTransition || scrollTransition.epoch !== epoch || scrollTransition.userInterrupted) return;
          scrollTransition.raf2 = 0;
          applyOnce();
          if (scrollTransition.settleTimer) clearTimeout(scrollTransition.settleTimer);
          scrollTransition.settleTimer = setTimeout(() => {
            if (scrollTransition && scrollTransition.epoch === epoch) {
              clearScrollTransition();
            }
          }, 220);
        });
      });
      return true;
    };

    const saveCurrentAnchor = () => {
      if (activeMode === 'timeline' && activeTimelineCtx && view.isMounted()) {
        const sess = timelineSessions.get(activeTimelineCtx.feedKey);
        if (sess) {
          const a = view.captureCurrentAnchor();
          const metrics = view.getScrollMetrics();
          if (a) {
            sess.savedAnchor = a;
            sess.savedHeaderScrollTop = null;
            const ls = layout.getState();
            sess.savedLayoutWidth = ls.containerWidth || 0;
            sess.savedLayoutCols = ls.columnCount || 0;
          } else {
            // User is in the header area above the feed: clear feed anchor and remember header offset
            sess.savedAnchor = null;
            sess.savedHeaderScrollTop = metrics ? Math.max(0, Math.round(metrics.scrollTop || 0)) : 0;
          }
        }
      } else if (activeMode === 'likes' && activeLikesCtx && view.isMounted()) {
        const handle = activeLikesCtx.route ? activeLikesCtx.route.handle : '';
        const uid = String(state.inlineLikes.accountUid || getLoggedInUserId() || '');
        const likesKey = `likes:${handle}:${uid}`;
        const a = view.captureCurrentAnchor();
        const metrics = view.getScrollMetrics();
        likesAnchors.set(likesKey, {
          anchor: a || null,
          headerScrollTop: a ? null : metrics ? Math.max(0, Math.round(metrics.scrollTop || 0)) : 0,
        });
      }
    };

    const removeTimelineHost = () => {
      const el = document.getElementById('xenh-masonry-host');
      if (el) el.remove();
      const legacyEl = document.getElementById('xenh-masonry-profile-host');
      if (legacyEl) legacyEl.remove();
    };

    const syncLikes = ({ route, hostEl, tablist, anchorLink }) => {
      if (!hostEl) return;
      clearTransitionState();
      const il = state.inlineLikes;
      const myUid = String(il.accountUid || getLoggedInUserId() || '');
      const feedKey = `likes:${route ? route.handle : ''}:${myUid}`;
      const targetShellKey = buildMasonryShellKey({ kind: 'likes', handle: route ? route.handle : '', accountUid: myUid });
      const switchedIntoLikes = activeMode !== 'likes' || store.getFeedKey() !== feedKey;
      let sourceCtx = null;
      if (switchedIntoLikes) {
        sourceCtx = getActiveShellContext() || consumeFreshShellHandoff();
      }
      if (activeMode === 'timeline') {
        deactivate({ restoreWindowScroll: false, preserveCanvas: true });
      }
      view.setEmptyNativeMode(false);
      activeMode = 'likes';
      activeLikesCtx = { route, hostEl, tablist, anchorLink };

      disconnectInlineLikesObserver();
      disconnectInlineLikesVideoObserver();
      closeInlineLikesImageLightbox(true);
      closeInlineLikesShareMenu();

      const firstId = il.items[0] ? il.items[0].tweetId : '';
      const lastId = il.items.length > 0 ? il.items[il.items.length - 1].tweetId : '';
      const sig = `${feedKey}|${il.items.length}|${firstId}|${lastId}|${il.loading ? 1 : 0}|${il.error}|${il.reachedEnd ? 1 : 0}|${il.bottomCursor}`;

      const needsMount = !view.isMounted() || view.getHostEl() !== hostEl;
      const savedLikes = likesAnchors.get(feedKey) || null;
      let tr = null;
      if (switchedIntoLikes) {
        tr = startScrollTransition({
          sourceCtx,
          targetShellKey,
          targetFeedKey: feedKey,
          accountUid: myUid,
          destinationAnchor: savedLikes && savedLikes.anchor ? savedLikes.anchor : null,
          destinationHeaderTop: savedLikes ? savedLikes.headerScrollTop : null,
        });
      }

      if (needsMount || sig !== lastLikesSig || store.getFeedKey() !== feedKey) {
        lastLikesSig = sig;
        const normalizedEntries = [];
        const tweets = [];
        const viewers = [];
        const rawEntries = store.getRawEntries();
        const count = store.getRawAllCount();
        const needReplace = needsMount || store.getFeedKey() !== feedKey ||
          store.getAccountUid() !== myUid || il.items.length < count ||
          (count > 0 && (rawEntries[0].tweetId !== firstId ||
            rawEntries[count - 1].tweetId !== il.items[count - 1]?.tweetId));
        for (let i = needReplace ? 0 : count; i < il.items.length; i++) {
          const norm = normalizeLegacyTweetToMasonry(il.items[i], 'likes');
          if (!norm) continue;
          normalizedEntries.push(norm.entry);
          tweets.push(norm.tweet);
          viewers.push(norm.viewer);
        }
        view.setPreserveSidebarOnReplace(Boolean(tr && tr.sameShell));
        store.syncSnapshot({
          feedKey,
          accountUid: myUid,
          normalizedEntries,
          tweets,
          viewers,
          bottomCursor: il.bottomCursor,
          reachedEnd: il.reachedEnd,
          loading: il.loading,
          error: il.error,
          errorKind: il.errorKind,
          mode: needReplace ? 'replace' : 'append',
        });
        view.setPreserveSidebarOnReplace(false);
      }
      if (needsMount) view.mount(hostEl);
      if (scrollTransition && scrollTransition.targetFeedKey === feedKey) {
        if (il.items.length > 0) {
          applyScrollTransitionOnContentReady(feedKey, {
            anchor: savedLikes && savedLikes.anchor ? savedLikes.anchor : null,
            headerTop: savedLikes ? savedLikes.headerScrollTop : null,
          });
        } else if (!il.loading) {
          clearScrollTransition();
        } else if (scrollTransition.sameShell) {
          view.setScrollTop(scrollTransition.targetTop);
        }
      }
      setTransitioningClass(false);
    };

    const wantsRouteMasonry = (preRoute) => {
      if (!state.config.enableMasonryFeed || !isSupportedFrontend()) return false;
      if (isActiveForLikes()) return true;
      const r = resolveTimelineRoute(preRoute);
      return Boolean(r && isPageEnabled(r.pageKey));
    };

    const ensureHostMountedForTransition = (primary, nativeSec, tablist) => {
      ensureMasonryStyles();
      let hostEl = document.getElementById('xenh-masonry-host');
      if (!hostEl) {
        hostEl = markMasonryOwn(document.createElement('div'));
        hostEl.id = 'xenh-masonry-host';
        hostEl.setAttribute('role', 'region');
      }
      if (nativeSec && nativeSec.parentElement) {
        if (hostEl.parentElement !== nativeSec.parentElement || hostEl.nextSibling !== nativeSec) {
          nativeSec.parentElement.insertBefore(hostEl, nativeSec);
        }
      } else if (
        primary &&
        (!hostEl.isConnected || (hostEl.parentElement === primary && tablist && primary.contains(tablist)))
      ) {
        // React temporarily unmounted the old <section> while loading the next sub-tab;
        // mount host right under the tablist row (or at end of primary) so the multi-column
        // loading skeleton stays seamlessly in place with zero layout jump.
        const isRowFlexParent = (el) => {
          if (!el) return false;
          try {
            const cs = getComputedStyle(el);
            return cs.display.includes('flex') && (cs.flexDirection === 'row' || cs.flexDirection === 'row-reverse');
          } catch (_) {
            return false;
          }
        };
        let anchor = tablist;
        while (
          anchor &&
          anchor.parentElement &&
          anchor.parentElement !== primary &&
          (anchor.parentElement.getBoundingClientRect().height <= 120 || isRowFlexParent(anchor.parentElement))
        ) {
          anchor = anchor.parentElement;
        }
        if (anchor && anchor.parentElement && !isRowFlexParent(anchor.parentElement)) {
          if (hostEl.parentElement !== anchor.parentElement || hostEl.previousSibling !== anchor) {
            anchor.parentElement.insertBefore(hostEl, anchor.nextSibling);
          }
        } else if (!hostEl.isConnected) {
          primary.appendChild(hostEl);
        }
      }
      return hostEl;
    };

    const isConfirmedEmptyNativeSection = (sec) => {
      if (!sec || !sec.isConnected) return false;
      if (
        sec.querySelector(
          'article, li[data-index], [data-testid="cellInnerDiv"], [role="progressbar"], [aria-busy="true"]'
        )
      ) {
        return false;
      }
      const cue = sec.querySelector(
        '[data-testid="emptyState"], [data-testid="empty_state_header_text"], h2:not(.sr-only)'
      );
      if (!cue) return false;
      return (cue.textContent || '').trim().length > 0;
    };

    const mountEmptyNativeWideShell = ({ primary, nativeSec, tablist, tlRoute }) => {
      clearTransitionState();
      clearScrollTransition();
      clearEmptyNativeKeepMark();
      sectionGuard.release();
      if (nativeSec) {
        try {
          nativeSec.setAttribute('data-xenh-masonry-keep-empty', '1');
          emptyNativeKeepSec = nativeSec;
        } catch (_) {}
      }
      const hostEl = ensureHostMountedForTransition(primary, nativeSec, tablist);
      view.setEmptyNativeMode(true);
      activeMode = 'timeline';
      activeTimelineCtx = {
        route: tlRoute,
        feedKey: tlRoute.feedKey,
        hostEl,
        nativeSec,
        tablist,
        anchorLink: (tablist && tablist.querySelector('a[href]')) || primary.querySelector('a[href]') || null,
      };
      if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) {
        view.mount(hostEl);
      }
      view.syncShellDecorations();
      view.setNewPostsNotice({ count: 0, showGeneric: false, avatars: [] });
    };

    const resolveTargetShellMeta = (preRoute) => {
      if (isInlineLikesViewRequested()) return null;
      const uid = String(getLoggedInUserId() || '');
      const effLoc = getEffectiveMasonryLocation();
      const pathname = String(effLoc.pathname || '');
      if (/^\/home\/?$/i.test(pathname)) {
        return {
          kind: 'home',
          pageKey: 'home',
          shellKey: JSON.stringify(['home', uid]),
          accountUid: uid,
          feedKey: '',
          route: null,
        };
      }
      const r = resolveTimelineRoute(preRoute);
      if (!r) return null;
      return {
        kind: r.kind,
        pageKey: r.pageKey,
        shellKey: r.shellKey || buildMasonryShellKey(r),
        accountUid: r.accountUid || uid,
        feedKey: r.feedKey || '',
        route: r,
      };
    };

    const installContentTransitionTimer = (tr) => {
      if (!tr) return;
      if (tr.timer) clearTimeout(tr.timer);
      const myEpoch = tr.epoch;
      tr.timer = setTimeout(() => {
        if (!transitionState || transitionState.epoch !== myEpoch) return;
        if (getEffectiveMasonryLocation().isOverlay) return;
        const targetKey = transitionState.feedKey;
        clearTransitionState();
        const s = targetKey ? timelineSessions.get(targetKey) : null;
        if (!s || (s.entries.length === 0 && !s.emptyAfterDismiss)) {
          clearScrollTransition();
          const curRoute = resolveTimelineRoute();
          const prim = getPrimaryColumn() || document.querySelector('main');
          const found = prim && curRoute && !curRoute.pending ? findMasonryTimelineSection(prim, curRoute.kind) : null;
          if (
            curRoute &&
            !curRoute.pending &&
            (!targetKey || curRoute.feedKey === targetKey) &&
            state.config.enableMasonryFeed &&
            isPageEnabled(curRoute.pageKey) &&
            found &&
            found.nativeSec &&
            found.nativeSec.isConnected &&
            !found.bookmarkSearchActive
          ) {
            mountEmptyNativeWideShell({
              primary: prim,
              nativeSec: found.nativeSec,
              tablist: found.tablist,
              tlRoute: curRoute,
            });
          } else {
            deactivate({ restoreWindowScroll: false });
          }
        }
      }, tr.cachedSwap ? 4000 : 6500);
    };

    const commitTransitionToContent = (tr, primary, preRoute = null) => {
      if (!tr) return null;
      ensureMasonryStyles();
      if (typeof syncCompactProfileHeader === 'function') {
        try {
          syncCompactProfileHeader();
        } catch (_) {}
      }
      tr.phase = 'await-content';
      clearEmptyNativeKeepMark();
      setTransitioningClass(true);

      let tlRoute = null;
      if (tr.pendingHomeTab) {
        const probed = resolveTimelineRoute(preRoute);
        if (probed && !probed.pending && probed.feedKey) {
          tr.pendingHomeTab = false;
          tr.feedKey = probed.feedKey;
          tr.route = probed;
          tlRoute = probed;
        }
      } else {
        tlRoute = tr.route || resolveTimelineRoute(preRoute);
        if (tlRoute && tlRoute.pending) tlRoute = null;
        if (tlRoute && tlRoute.feedKey) {
          tr.feedKey = tlRoute.feedKey;
          tr.route = tlRoute;
        }
      }

      if (!tlRoute) {
        // Old wrapper detached and new Home tablist/section hasn't mounted yet: show wide skeleton.
        if (primary) {
          if (view.isMounted() && tr.sourceHost && view.getHostEl() === tr.sourceHost && !tr.sourceHost.isConnected) {
            view.dispose({ restoreWindowScroll: false, preserveCanvas: true });
          }
          view.setEmptyNativeMode(false);
          const hostEl = ensureHostMountedForTransition(primary, null, null);
          store.syncSnapshot({
            feedKey: '',
            accountUid: tr.accountUid,
            normalizedEntries: [],
            tweets: [],
            viewers: [],
            bottomCursor: '',
            reachedEnd: false,
            loading: true,
            error: '',
            mode: 'replace',
          });
          if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) {
            view.mount(hostEl);
          }
          view.syncShellDecorations();
        }
        installContentTransitionTimer(tr);
        return null;
      }

      invalidateRequests(tlRoute.feedKey);
      const found = primary ? findMasonryTimelineSection(primary, tlRoute.kind) : null;
      const freshNativeSec =
        found &&
        found.nativeSec &&
        found.nativeSec.parentElement &&
        (tr.mode === 'same-shell' || found.nativeSec !== tr.sourceNativeSec)
          ? found.nativeSec
          : null;

      if (freshNativeSec) {
        // Target <section> is already mounted in the new wrapper: let syncTimelinePageImpl perform
        // the atomic Store-first mount + hide + decorate + scroll-restore in this exact microtask.
        installContentTransitionTimer(tr);
        return tlRoute;
      }

      // Target wrapper/header may be mounting while <section> is still pending (e.g. Classic X Home -> Profile).
      // Establish wide canvas + multi-column loading skeleton and decorate newly mounted header/tablist immediately.
      if (primary) {
        view.setEmptyNativeMode(false);
        const hostEl = ensureHostMountedForTransition(primary, null, found?.tablist || null);
        const targetKey = tlRoute.feedKey;
        const accountUid = tlRoute.accountUid || String(getLoggedInUserId() || '');
        if (view.isMounted() && tr.sourceHost && view.getHostEl() === tr.sourceHost && !tr.sourceHost.isConnected) {
          view.dispose({ restoreWindowScroll: false, preserveCanvas: true });
        }
        startScrollTransition({
          sourceCtx: tr.sourceCtx,
          targetShellKey: tr.targetShellKey,
          targetFeedKey: targetKey,
          accountUid,
          destinationAnchor: null,
          destinationHeaderTop: null,
        });
        activeMode = 'timeline';
        activeTimelineCtx = {
          route: tlRoute,
          feedKey: targetKey,
          hostEl,
          nativeSec: null,
          tablist: found?.tablist || null,
          anchorLink: null,
        };
        store.syncSnapshot({
          feedKey: targetKey,
          accountUid,
          normalizedEntries: [],
          tweets: [],
          viewers: [],
          bottomCursor: '',
          reachedEnd: false,
          loading: true,
          error: '',
          mode: 'replace',
        });
        if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) {
          view.mount(hostEl);
        }
        view.syncShellDecorations();
        view.setScrollTop(0);
      }
      installContentTransitionTimer(tr);
      return null;
    };

    const beginShellTransition = (targetMeta, { mode = 'cross-shell' } = {}) => {
      if (!targetMeta || !targetMeta.accountUid) return;
      ensureMasonryStyles();
      const prevTr = transitionState;
      const reusePrevSource = Boolean(prevTr && isSourceDomStillConnected(prevTr));
      const sourceSnap = reusePrevSource
        ? {
            sourcePrimary: prevTr.sourcePrimary,
            sourceNativeSec: prevTr.sourceNativeSec,
            sourceTablist: prevTr.sourceTablist,
            sourceTabs: prevTr.sourceTabs,
            sourceHost: prevTr.sourceHost,
          }
        : captureSourceDomSnapshot(targetMeta);
      const sourceCtx = (reusePrevSource && prevTr.sourceCtx) || getActiveShellContext() || consumeFreshShellHandoff();
      const sourceShellKey =
        (reusePrevSource && prevTr.sourceShellKey) ||
        (sourceCtx && sourceCtx.shellKey) ||
        '';
      const sourceFeedKey =
        (reusePrevSource && prevTr.sourceFeedKey) ||
        (sourceCtx && sourceCtx.feedKey) ||
        '';

      const keepClass = mode === 'cross-shell';
      clearTransitionState({ keepClass });
      if (mode === 'cross-shell') {
        if (!reusePrevSource) saveCurrentAnchor();
        detachRelayHomeWatcher();
        invalidateRequests(targetMeta.kind === 'home' ? '' : targetMeta.feedKey || '');
      }

      const epoch = ++transitionEpoch;
      const tr = {
        epoch,
        phase: 'await-shell',
        mode,
        pendingHomeTab: targetMeta.kind === 'home',
        targetShellKey: targetMeta.shellKey || '',
        targetPageKey: targetMeta.pageKey || '',
        targetKind: targetMeta.kind || '',
        feedKey: targetMeta.kind === 'home' ? '' : targetMeta.feedKey || '',
        route: targetMeta.kind === 'home' ? null : targetMeta.route || null,
        accountUid: targetMeta.accountUid,
        ...sourceSnap,
        sourceShellKey,
        sourceFeedKey,
        sourceCtx,
        cachedSwap: false,
        startedAt: Date.now(),
        timer: 0,
      };
      transitionState = tr;

      const primary = getPrimaryColumn() || document.querySelector('main');
      const sourceAlive = isSourceDomStillConnected(sourceSnap);
      if (sourceAlive && !isShellSwapDetected(tr, primary)) {
        // Outgoing page DOM is still mounted on screen (e.g. x-web during the 6ms -> ~350ms swap window):
        // Freeze outgoing page cleanly (preserve compact profile header, old masonry feed & scroll).
        // For cross-shell, enable transitioning CSS so incoming <section> collapses on first style calc;
        // for cold-entry from non-masonry (Explore/Tweet), do not distort outgoing page until swap begins.
        if (mode === 'cross-shell') {
          setTransitioningClass(true);
        }
        tr.timer = setTimeout(() => {
          if (!transitionState || transitionState.epoch !== epoch) return;
          if (getEffectiveMasonryLocation().isOverlay) return;
          clearTransitionState();
          syncTimelinePage(null);
        }, 5500);
        return;
      }

      // Source DOM already detached / replaced (e.g. Classic X at navigatesuccess): hand over immediately.
      const readyRoute = commitTransitionToContent(tr, primary, null);
      if (readyRoute) {
        syncTimelinePage(null);
      }
    };

    const beginFeedTransition = (tlRoute, { mode = 'same-shell' } = {}) => {
      if (!tlRoute || tlRoute.pending || !tlRoute.accountUid || !isSupportedFrontend()) return;
      ensureMasonryStyles();
      const sourceSnap = captureSourceDomSnapshot();
      const sourceCtx = getActiveShellContext() || consumeFreshShellHandoff();
      const targetKey = tlRoute.feedKey;
      const targetShellKey = tlRoute.shellKey || buildMasonryShellKey(tlRoute);
      const accountUid = tlRoute.accountUid || String(getLoggedInUserId() || '');

      // If this is actually a cross-shell switch triggered from syncTimelinePageImpl, route through
      // the two-phase shell transition so outgoing DOM & compact header stay clean.
      if (
        mode !== 'same-shell' ||
        (sourceCtx && sourceCtx.shellKey && targetShellKey && sourceCtx.shellKey !== targetShellKey)
      ) {
        beginShellTransition(
          {
            kind: tlRoute.kind,
            pageKey: tlRoute.pageKey,
            shellKey: targetShellKey,
            accountUid,
            feedKey: targetKey,
            route: tlRoute,
          },
          { mode: activeMode ? 'cross-shell' : 'cold-entry' }
        );
        return;
      }

      clearTransitionState({ keepClass: true });
      clearEmptyNativeKeepMark();
      setTransitioningClass(true);
      saveCurrentAnchor();
      detachRelayHomeWatcher();
      invalidateRequests(targetKey);
      view.setEmptyNativeMode(false);
      if (view.isMounted()) {
        view.setNewPostsNotice({ count: 0, showGeneric: false });
      }
      const primary = getPrimaryColumn() || document.querySelector('main');
      const existingHost = document.getElementById('xenh-masonry-host');
      if (primary && (!existingHost || !existingHost.isConnected || !view.isMounted())) {
        const found = findMasonryTimelineSection(primary, tlRoute.kind);
        const hostEl = ensureHostMountedForTransition(primary, found?.nativeSec || null, found?.tablist || null);
        if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) {
          view.mount(hostEl);
        }
      }
      const cachedSess = timelineSessions.get(targetKey);
      const epoch = ++transitionEpoch;

      if (cachedSess && cachedSess.entries.length > 0 && view.isMounted()) {
        // Instant zero-jump swap when returning to a cached same-shell tab (e.g. For You <-> Following
        // or returning to a previously visited Profile tab). Keep transitionState active
        // while React swaps the underlying native <section> so syncTimelinePageImpl never
        // tears down Masonry during the transient DOM gap.
        const tr = startScrollTransition({
          sourceCtx,
          targetShellKey,
          targetFeedKey: targetKey,
          accountUid,
          destinationAnchor: cachedSess.savedAnchor || null,
          destinationHeaderTop: cachedSess.savedHeaderScrollTop,
        });
        activeMode = 'timeline';
        if (activeTimelineCtx) {
          activeTimelineCtx.route = tlRoute;
          activeTimelineCtx.feedKey = targetKey;
        } else {
          const curHost = document.getElementById('xenh-masonry-host');
          activeTimelineCtx = {
            route: tlRoute,
            feedKey: targetKey,
            hostEl: curHost,
            nativeSec: null,
            tablist: null,
            anchorLink: null,
          };
        }
        view.setPreserveSidebarOnReplace(tr.sameShell);
        pushTimelineSessionToStore(cachedSess, { forceReplace: true });
        view.setPreserveSidebarOnReplace(false);
        syncNewPostsNotice(cachedSess);
        if (tlRoute.kind === 'home' && cachedSess.relayId) attachRelayHomeWatcher();
        applyScrollTransitionOnContentReady(targetKey, {
          anchor: cachedSess.savedAnchor || null,
          headerTop: cachedSess.savedHeaderScrollTop,
        });
        transitionState = {
          epoch,
          phase: 'await-content',
          mode: 'same-shell',
          pendingHomeTab: false,
          targetShellKey,
          targetPageKey: tlRoute.pageKey || '',
          targetKind: tlRoute.kind || '',
          feedKey: targetKey,
          route: tlRoute,
          accountUid,
          ...sourceSnap,
          sourceShellKey: (sourceCtx && sourceCtx.shellKey) || '',
          sourceFeedKey: (sourceCtx && sourceCtx.feedKey) || '',
          sourceCtx,
          cachedSwap: true,
          startedAt: Date.now(),
          timer: 0,
        };
        installContentTransitionTimer(transitionState);
        return;
      }

      // Keep wide canvas + collapsed sidebar intact and show multi-column loading skeleton
      // while the destination sub-tab fetches its posts.
      const tr = startScrollTransition({
        sourceCtx,
        targetShellKey,
        targetFeedKey: targetKey,
        accountUid,
        destinationAnchor: null,
        destinationHeaderTop: null,
      });
      activeMode = 'timeline';
      if (activeTimelineCtx) {
        activeTimelineCtx.route = tlRoute;
        activeTimelineCtx.feedKey = targetKey;
      } else {
        const curHost = document.getElementById('xenh-masonry-host');
        activeTimelineCtx = {
          route: tlRoute,
          feedKey: targetKey,
          hostEl: curHost,
          nativeSec: null,
          tablist: null,
          anchorLink: null,
        };
      }
      view.setPreserveSidebarOnReplace(tr.sameShell);
      store.syncSnapshot({
        feedKey: targetKey,
        accountUid,
        normalizedEntries: [],
        tweets: [],
        viewers: [],
        bottomCursor: '',
        reachedEnd: false,
        loading: true,
        error: '',
        mode: 'replace',
      });
      view.setPreserveSidebarOnReplace(false);
      if (view.isMounted()) {
        view.setScrollTop(tr.sameShell ? tr.targetTop : 0);
      } else {
        const sc = resolveMasonryScrollerEl();
        if (sc) sc.scrollTop = tr.sameShell ? tr.targetTop : 0;
      }

      transitionState = {
        epoch,
        phase: 'await-content',
        mode: 'same-shell',
        pendingHomeTab: false,
        targetShellKey,
        targetPageKey: tlRoute.pageKey || '',
        targetKind: tlRoute.kind || '',
        feedKey: targetKey,
        route: tlRoute,
        accountUid,
        ...sourceSnap,
        sourceShellKey: (sourceCtx && sourceCtx.shellKey) || '',
        sourceFeedKey: (sourceCtx && sourceCtx.feedKey) || '',
        sourceCtx,
        cachedSwap: false,
        startedAt: Date.now(),
        timer: 0,
      };
      installContentTransitionTimer(transitionState);
    };

    const syncTimelinePage = (preRoute) => {
      try {
        syncTimelinePageImpl(preRoute);
      } catch (_) {
        clearTransitionState();
        deactivate({ restoreWindowScroll: true });
        removeTimelineHost();
      }
    };
    const syncTimelinePageImpl = (preRoute) => {
      if (!state.config.enableMasonryFeed && !activeMode && !transitionState) return;
      const nativeSens = isNativeDisplaySensitiveMediaEnabled();
      if (nativeSens !== lastNativeSensitiveAllowed) {
        lastNativeSensitiveAllowed = nativeSens;
        if (view.isMounted()) {
          onConfigChange('autoShowSensitiveContent');
          return;
        }
      }
      if (!isSupportedFrontend()) {
        if (transitionState && Date.now() - transitionState.startedAt < 1500) {
          return;
        }
        clearTransitionState();
        if (activeMode === 'timeline') deactivate();
        return;
      }
      const effLoc = getEffectiveMasonryLocation();
      const isHomePath = /^\/home\/?$/i.test(effLoc.pathname);
      if (!isWatchedInlineTabPath()) detachHomeTabWatcher();

      // Phase 1 (await-shell): keep outgoing page frozen until React detaches old wrapper or mounts target DOM.
      if (transitionState && transitionState.phase === 'await-shell') {
        const targetMeta = resolveTargetShellMeta(preRoute);
        if (
          !targetMeta ||
          targetMeta.shellKey !== transitionState.targetShellKey ||
          !state.config.enableMasonryFeed ||
          !isPageEnabled(targetMeta.pageKey)
        ) {
          clearTransitionState();
          if (!targetMeta || !state.config.enableMasonryFeed || !isPageEnabled(targetMeta.pageKey)) {
            if (activeMode === 'timeline') deactivate({ restoreWindowScroll: false });
            return;
          }
        } else {
          const primary = getPrimaryColumn() || document.querySelector('main');
          if (!isShellSwapDetected(transitionState, primary)) {
            return;
          }
          const readyRoute = commitTransitionToContent(transitionState, primary, preRoute);
          if (!readyRoute) return;
        }
      }

      // Phase 2 (await-content) with unresolved pendingHomeTab: wait for real Home tablist / controller.
      if (transitionState && transitionState.phase === 'await-content' && transitionState.pendingHomeTab) {
        const primary = getPrimaryColumn() || document.querySelector('main');
        const probed = resolveTimelineRoute(preRoute);
        if (!probed || probed.kind !== 'home' || !state.config.enableMasonryFeed || !isPageEnabled('home')) {
          clearTransitionState();
          if (activeMode === 'timeline') deactivate({ restoreWindowScroll: false });
          return;
        }
        if (probed.pending) {
          if (primary) view.syncShellDecorations();
          return;
        }
        transitionState.pendingHomeTab = false;
        transitionState.feedKey = probed.feedKey;
        transitionState.route = probed;
      }

      const tlRoute = resolveTimelineRoute(preRoute);
      if (
        effLoc.isOverlay &&
        tlRoute &&
        !tlRoute.pending &&
        activeMode === 'timeline' &&
        activeTimelineCtx &&
        activeTimelineCtx.feedKey === tlRoute.feedKey &&
        activeTimelineCtx.hostEl?.isConnected &&
        state.config.enableMasonryFeed &&
        isPageEnabled(tlRoute.pageKey)
      ) {
        // Keep the underlying Masonry view untouched while a native modal route overlays the page.
        return;
      }
      if (!tlRoute) {
        clearTransitionState();
        // Keep watching /home tablist even while a pinned custom list tab is active so switching back
        // to For You / Following re-activates Masonry immediately without a URL change.
        if (isHomePath && state.config.enableMasonryFeed && isPageEnabled('home')) {
          const primary = getPrimaryColumn() || document.querySelector('main');
          const found = findMasonryTimelineSection(primary, 'home');
          if (found && found.tablist) attachHomeTabWatcher(found.tablist);
        }
        if (activeMode === 'timeline') {
          deactivate({ restoreWindowScroll: false });
        } else {
          removeTimelineHost();
          sectionGuard.release();
        }
        return;
      }
      if (tlRoute.pending) {
        return;
      }

      if (!state.config.enableMasonryFeed || !isPageEnabled(tlRoute.pageKey)) {
        clearTransitionState();
        detachHomeTabWatcher();
        if (activeMode === 'timeline') {
          deactivate({ restoreWindowScroll: true });
        } else {
          removeTimelineHost();
          sectionGuard.release();
        }
        return;
      }

      if (
        activeTimelineCtx &&
        activeTimelineCtx.feedKey !== tlRoute.feedKey &&
        (!transitionState || transitionState.feedKey !== tlRoute.feedKey)
      ) {
        const curShellKey =
          (activeTimelineCtx.route && (activeTimelineCtx.route.shellKey || buildMasonryShellKey(activeTimelineCtx.route))) ||
          '';
        const nextShellKey = tlRoute.shellKey || buildMasonryShellKey(tlRoute);
        const sameShell = Boolean(curShellKey && nextShellKey && curShellKey === nextShellKey);
        beginFeedTransition(tlRoute, { mode: sameShell ? 'same-shell' : 'cross-shell' });
        if (transitionState && transitionState.phase === 'await-shell') return;
      }
      invalidateRequests(tlRoute.feedKey);
      const primary = getPrimaryColumn() || document.querySelector('main');
      if (!primary) return;
      const { nativeSec, tablist, bookmarkSearchActive } = findMasonryTimelineSection(primary, tlRoute.kind);
      if ((tlRoute.kind === 'home' || (tlRoute.kind === 'communities' && tlRoute.communityId)) && tablist) {
        attachHomeTabWatcher(tablist);
      }
      const inTransition = Boolean(transitionState && transitionState.feedKey === tlRoute.feedKey);
      if (bookmarkSearchActive) {
        clearTransitionState();
        if (activeMode === 'timeline') {
          deactivate({ restoreWindowScroll: false });
        } else {
          removeTimelineHost();
          sectionGuard.release();
        }
        return;
      }
      // During cross-shell / cold-entry handoff, never mistake the outgoing page's stale <section>
      // for the destination page's timeline section.
      if (
        inTransition &&
        transitionState.mode !== 'same-shell' &&
        nativeSec &&
        transitionState.sourceNativeSec &&
        nativeSec === transitionState.sourceNativeSec
      ) {
        sectionGuard.hide(nativeSec);
        view.syncShellDecorations();
        return;
      }
      if (!nativeSec || !nativeSec.parentElement) {
        if (inTransition) {
          // React temporarily unmounted the old <section> during a sub-tab or route swap:
          // keep Masonry wide canvas and loading skeleton visible with zero jump.
          const hostEl = ensureHostMountedForTransition(primary, null, tablist);
          if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) {
            view.mount(hostEl);
          }
          view.syncShellDecorations();
          return;
        }
        if (holdTransientRecovery(tlRoute, 'missing_section')) return;
        if (activeMode === 'timeline') {
          deactivate({ restoreWindowScroll: false });
        } else {
          removeTimelineHost();
          sectionGuard.release();
        }
        return;
      }

      if (!tlRoute.accountUid || !resolveMasonryScrollerEl()) return;
      const relay = relayTimelineFor(nativeSec);
      let sess = getOrCreateTimelineSession(tlRoute.feedKey, tlRoute.accountUid, tlRoute);
      let isEmptyTerminatedTab = false;
      let forceReplaceSession = false;
      if (nativeSec.querySelector('li[data-index]')) {
        const matches = relay && opMatchesRoute(relay.operation, tlRoute);
        if (!matches || (!relay.controller && typeof relay.fetchPage !== 'function' && !relay.record.is_terminated_at_bottom)) {
          if (inTransition) {
            const hostEl = ensureHostMountedForTransition(primary, nativeSec, tablist);
            sectionGuard.hide(nativeSec);
            if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) view.mount(hostEl);
            view.syncShellDecorations();
            return;
          }
          if (holdTransientRecovery(tlRoute, 'relay_mismatch')) return;
          if (activeMode === 'timeline') deactivate();
          return;
        }
        // Prevent transient cross-tab contamination when switching between tabs that share the same
        // GraphQL operation (e.g. two pinned communities on /home) before React swaps the <section>.
        let relayOwnedByOther = false;
        for (const [otherKey, otherSess] of timelineSessions.entries()) {
          if (otherKey !== sess.feedKey && otherSess && otherSess.relayId === relay.id) {
            relayOwnedByOther = true;
            break;
          }
        }
        if (relayOwnedByOther) {
          if (inTransition) {
            const hostEl = ensureHostMountedForTransition(primary, nativeSec, tablist);
            sectionGuard.hide(nativeSec);
            if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) view.mount(hostEl);
            view.syncShellDecorations();
            return;
          }
          if (holdTransientRecovery(tlRoute, 'relay_owned_by_other')) return;
          if (activeMode === 'timeline') deactivate({ restoreWindowScroll: false });
          return;
        }
        const relayReset = Boolean(
          sess.homeRefresh !== 'loading' &&
            sess.relayId &&
            sess.relayId === relay.id &&
            detectRelayTimelineReset(sess, relay)
        );
        if ((sess.relayId && sess.relayId !== relay.id) || relayReset) {
          timelineSessions.delete(sess.feedKey);
          sess = getOrCreateTimelineSession(tlRoute.feedKey, tlRoute.accountUid, tlRoute);
          forceReplaceSession = true;
        }
        const curRefs = relay.record.entries.__refs;
        const curClearedLen = Array.isArray(relay.record.cleared_cursors) ? relay.record.cleared_cursors.length : 0;
        const curFirstRef = curRefs.length > 0 ? curRefs[0] : '';
        const curLastRef = curRefs.length > 0 ? curRefs[curRefs.length - 1] : '';
        const relayMeasure = measureRelayTimelineState(relay.source, curRefs, sess.relayMeasure);
        let hasUnseenRelayRef = false;
        if (sess.relayRefs && Array.isArray(curRefs)) {
          for (let ri = 0; ri < curRefs.length; ri++) {
            if (!sess.relayRefs.has(curRefs[ri])) {
              hasUnseenRelayRef = true;
              break;
            }
          }
        }
        const shouldReadRelay =
          !sess.loading &&
          sess.homeRefresh !== 'loading' &&
          (forceReplaceSession ||
            hasUnseenRelayRef ||
            curClearedLen !== (sess.relayClearedCount || 0) ||
            curFirstRef !== (sess.relayFirstRef || '') ||
            curLastRef !== (sess.relayLastRef || '') ||
            (sess.reachedEnd
              ? relayMeasure.contentCount > (sess.relayContentCount || 0) ||
                relayMeasure.moduleItemsCount > (sess.relayModuleItemsCount || 0)
              : sess.relayRefs?.size !== curRefs.length ||
                relayMeasure.moduleItemsCount !== (sess.relayModuleItemsCount || 0) ||
                relay.record.bottom_cursor !== sess.bottomCursor ||
                (relay.record.top_cursor || '') !== sess.topCursor));
        if (shouldReadRelay) {
          readRelayPage(sess, relay);
        }
        if (tlRoute.kind === 'home') {
          syncRelayHeldEntries(sess, relay);
        }
        if (!sess.entries.length && relay.record.is_terminated_at_bottom === true && curRefs.length === 0) {
          isEmptyTerminatedTab = true;
        }
      } else if (!sess.entries.length && !sess.emptyAfterDismiss) {
        hydrateSessionFromClassicRedux(sess, nativeSec, tlRoute.expectedTimelineId || '');
        if (!sess.entries.length && tlRoute.expectedTimelineId) {
          const reduxSt = getClassicReduxTimelineStatus(tlRoute.expectedTimelineId);
          if (reduxSt && reduxSt.atBottom) isEmptyTerminatedTab = true;
        }
        if (!sess.entries.length && !isEmptyTerminatedTab && isConfirmedEmptyNativeSection(nativeSec)) {
          isEmptyTerminatedTab = true;
        }
      } else if (
        sess.entries.length > 0 &&
        (!view.isMounted() || activeMode !== 'timeline' || activeTimelineCtx?.feedKey !== tlRoute.feedKey)
      ) {
        // Re-entering a Classic X timeline whose Redux store was replaced while Masonry was unmounted
        const tlId = String(tlRoute.expectedTimelineId || sess.classicTimelineId || '');
        if (tlId) {
          const liveRedux = parseClassicReduxTimeline(tlId, `tl:${sess.feedKey}`);
          if (liveRedux && liveRedux.items.length > 0) {
            const sample = liveRedux.items.slice(0, 10);
            const hasAnyOverlap = sample.some((it) => {
              const ids = collectNormTweetIds(it);
              return ids.some((id) => sess.seenIds.has(id));
            });
            if (!hasAnyOverlap) {
              resetTimelineSessionData(sess);
              sess.classicTimelineId = tlId;
              ingestParsedPayload(sess, liveRedux, '');
              forceReplaceSession = true;
            }
          }
        }
      }
      clearTransientRecovery();
      // Leave empty/restricted native timelines fully interactive inside the wide shell (0px horizontal jump),
      // while keeping Masonry loading skeleton smoothly mounted during cold entry & active tab/route transitions.
      const sectionBlocked = isSectionTemporarilyFailed(nativeSec, tlRoute.feedKey);
      if (sectionBlocked || (!sess.entries.length && !sess.emptyAfterDismiss)) {
        if (sectionBlocked) {
          clearTransitionState();
          clearScrollTransition();
          if (activeMode === 'timeline') deactivate({ restoreWindowScroll: false });
          return;
        }
        if (isEmptyTerminatedTab) {
          mountEmptyNativeWideShell({ primary, nativeSec, tablist, tlRoute });
          return;
        }
        if (!inTransition) {
          beginFeedTransition(tlRoute);
        }
        const hostEl = ensureHostMountedForTransition(primary, nativeSec, tablist);
        sectionGuard.hide(nativeSec);
        view.setEmptyNativeMode(false);
        activeMode = 'timeline';
        activeTimelineCtx = {
          route: tlRoute,
          feedKey: tlRoute.feedKey,
          hostEl,
          nativeSec,
          tablist,
          anchorLink: (tablist && tablist.querySelector('a[href]')) || primary.querySelector('a[href]') || null,
        };
        if (hostEl && (!view.isMounted() || view.getHostEl() !== hostEl)) view.mount(hostEl);
        view.syncShellDecorations();
        return;
      }
      // Hide nativeSec BEFORE clearing html.xenh-masonry-transitioning, and wait until hostEl
      // is mounted and shell decorations are tagged before releasing the transition class.
      const wasEmptyNative = view.isEmptyNativeMode();
      view.setEmptyNativeMode(false);
      clearEmptyNativeKeepMark();
      const wasTransitioning = inTransition || activeMode === 'timeline';
      const pendingTrSourceCtx = inTransition && transitionState ? transitionState.sourceCtx : null;
      ensureMasonryStyles();
      if (wasTransitioning) {
        sectionGuard.hide(nativeSec);
      }
      let hostEl = document.getElementById('xenh-masonry-host');
      if (!hostEl) {
        hostEl = markMasonryOwn(document.createElement('div'));
        hostEl.id = 'xenh-masonry-host';
        hostEl.setAttribute('role', 'region');
      }

      const switchedFeed =
        activeMode !== 'timeline' || !activeTimelineCtx || activeTimelineCtx.feedKey !== tlRoute.feedKey;
      let syncSourceCtx = null;
      if (switchedFeed) {
        syncSourceCtx = pendingTrSourceCtx || getActiveShellContext() || consumeFreshShellHandoff();
        if (!pendingTrSourceCtx) saveCurrentAnchor();
        if (activeMode === 'likes' && view.isMounted()) {
          view.dispose({ restoreWindowScroll: false, preserveCanvas: true });
        }
      }
      if (hostEl.parentElement !== nativeSec.parentElement || hostEl.nextSibling !== nativeSec) {
        nativeSec.parentElement.insertBefore(hostEl, nativeSec);
      }

      ensureVideoVolumeSyncInstalled();
      refreshVideoVolumeFromNativeStorage();
      const anchorLink =
        (tablist && tablist.querySelector('a[href]')) || primary.querySelector('a[href]') || null;
      activeMode = 'timeline';
      activeTimelineCtx = {
        route: tlRoute,
        feedKey: tlRoute.feedKey,
        hostEl,
        nativeSec,
        tablist,
        anchorLink,
      };

      const justMounted = !view.isMounted() || view.getHostEl() !== hostEl;
      const wasLoadingPlaceholder =
        wasEmptyNative ||
        (store.getFeedKey() === tlRoute.feedKey && store.getAllCount() === 0 && store.getMeta().loading);
      const hasMatchingTransition = Boolean(scrollTransition && scrollTransition.targetFeedKey === tlRoute.feedKey);
      if (!hasMatchingTransition && (switchedFeed || justMounted || wasLoadingPlaceholder)) {
        const handoff = syncSourceCtx || consumeFreshShellHandoff();
        if (handoff || sess.savedAnchor || sess.savedHeaderScrollTop !== null) {
          startScrollTransition({
            sourceCtx: handoff,
            targetShellKey: tlRoute.shellKey || buildMasonryShellKey(tlRoute),
            targetFeedKey: tlRoute.feedKey,
            accountUid: tlRoute.accountUid || String(getLoggedInUserId() || ''),
            destinationAnchor: sess.savedAnchor || null,
            destinationHeaderTop: sess.savedHeaderScrollTop,
          });
        }
      }
      if (switchedFeed && view.isMounted() && view.getHostEl() !== hostEl) {
        view.dispose({ restoreWindowScroll: false, preserveCanvas: true });
      }
      // Mount reads the store synchronously. Never paint the previous route's media.
      view.setPreserveSidebarOnReplace(Boolean(scrollTransition && scrollTransition.sameShell));
      pushTimelineSessionToStore(sess, { forceReplace: switchedFeed || justMounted || wasLoadingPlaceholder || forceReplaceSession });
      view.setPreserveSidebarOnReplace(false);
      if (justMounted) view.mount(hostEl);
      view.syncShellDecorations();
      clearTransitionState();
      if (tlRoute.kind === 'home' && sess.relayId) {
        if (relay && relay.id === sess.relayId) syncRelayHeldEntries(sess, relay);
        attachRelayHomeWatcher();
      } else {
        detachRelayHomeWatcher();
      }
      syncNewPostsNotice(sess);

      // Level 1 (Hot) & Level 2 (Reflow) SPA Back Recovery & Same-Shell Cold Tab Placement:
      // Honor active scrollTransition (with epoch guard & user-scroll interruption), or reset to top
      // ONLY on cross-page navigations without a saved anchor.
      if (scrollTransition && scrollTransition.targetFeedKey === sess.feedKey && sess.entries.length > 0) {
        applyScrollTransitionOnContentReady(sess.feedKey, {
          anchor: sess.savedAnchor || null,
          headerTop: sess.savedHeaderScrollTop,
        });
      } else if ((switchedFeed || justMounted || wasLoadingPlaceholder) && sess.savedAnchor && sess.entries.length > 0) {
        const saved = sess.savedAnchor;
        const restoreEpoch = ++scrollTransitionEpoch;
        requestAnimationFrame(() => {
          if (
            scrollTransitionEpoch === restoreEpoch &&
            activeMode === 'timeline' &&
            activeTimelineCtx &&
            activeTimelineCtx.feedKey === sess.feedKey
          ) {
            view.reflowLayout({ reason: 'restore', force: false, preserveAnchor: false });
            view.restoreAnchor(saved);
          }
        });
      } else if ((switchedFeed || wasLoadingPlaceholder || forceReplaceSession) && !sess.savedAnchor) {
        const sc = resolveMasonryScrollerEl();
        if (sc) sc.scrollTop = 0;
      }

      const checkGen = generation;
      const checkFeedKey = tlRoute.feedKey;
      const verifyMountedCards = (frames, needHide) => {
        if (
          generation !== checkGen ||
          transitionState ||
          activeMode !== 'timeline' ||
          activeTimelineCtx?.feedKey !== checkFeedKey ||
          activeTimelineCtx?.nativeSec !== nativeSec ||
          activeTimelineCtx.hostEl !== hostEl
        ) {
          return;
        }
        const isLegitFilteredEmpty = store.getRawAllCount() > 0 && store.getAllCount() === 0;
        if (
          document.hidden ||
          getEffectiveMasonryLocation().isOverlay ||
          sess.emptyAfterDismiss ||
          isLegitFilteredEmpty
        ) {
          if (needHide && nativeSec.isConnected) sectionGuard.hide(nativeSec);
          return;
        }
        if (
          hostEl.querySelectorAll('.xenh-masonry-root').length === 1 &&
          hostEl.querySelector('.xenh-masonry-card')?.offsetHeight &&
          nativeSec.isConnected
        ) {
          failedSections.delete(nativeSec);
          if (needHide) sectionGuard.hide(nativeSec);
        } else if (frames > 0) {
          requestAnimationFrame(() => verifyMountedCards(frames - 1, needHide));
        } else {
          recordSectionMountFailure(nativeSec, checkFeedKey);
          deactivate();
        }
      };
      if (!nativeSec.hasAttribute('data-xenh-masonry-hidden-section')) {
        verifyMountedCards(10, true);
      } else if (wasTransitioning) {
        verifyMountedCards(10, false);
      }
    };

    const deactivate = ({ restoreWindowScroll = true, nextFeedKey = '', preserveCanvas = false } = {}) => {
      clearTransitionState();
      clearScrollTransition();
      clearTransientRecovery();
      clearOverlayRecheck();
      clearEmptyNativeKeepMark();
      overlayGraceUntil = 0;
      if (!preserveCanvas) pendingShellHandoff = null;
      detachRelayHomeWatcher();
      if (activeMode === 'timeline') invalidateRequests(nextFeedKey);
      saveCurrentAnchor();
      if (!state.config.enableMasonryFeed || !isWatchedInlineTabPath()) detachHomeTabWatcher();
      // Unconditionally call idempotent view.dispose() even if React already detached rootEl
      // so global scroll-lock, wide classes, and document listeners never leak on SPA unmount.
      view.dispose({ restoreWindowScroll: preserveCanvas ? false : restoreWindowScroll, preserveCanvas });
      sectionGuard.release();
      media.dispose();
      if (activeMode === 'timeline') {
        removeTimelineHost();
      }
      activeMode = '';
      activeLikesCtx = null;
      activeTimelineCtx = null;
      lastLikesSig = '';
    };

    const isFreshLikesSync = (route) => {
      if (activeMode !== 'likes' || !view.isMounted()) return false;
      const il = state.inlineLikes;
      const myUid = String(il.accountUid || getLoggedInUserId() || '');
      const feedKey = `likes:${route ? route.handle : ''}:${myUid}`;
      const firstId = il.items[0] ? il.items[0].tweetId : '';
      const lastId = il.items.length > 0 ? il.items[il.items.length - 1].tweetId : '';
      const sig = `${feedKey}|${il.items.length}|${firstId}|${lastId}|${il.loading ? 1 : 0}|${il.error}|${il.reachedEnd ? 1 : 0}|${il.bottomCursor}`;
      return sig === lastLikesSig && view.getRenderedStoreVersion() === store.getVersion();
    };

    const onAccountChange = () => {
      invalidateRequests();
      clearTransientRecovery();
      clearOverlayRecheck();
      overlayGraceUntil = 0;
      lastConfirmedBaseLoc = null;
      failedSections = new WeakMap();
      dismissedTweetIdsByFeed.clear();
      deletedTweetIds.clear();
      mutedAuthorIdsByAccount.clear();
      reportedImpressionKeys.clear();
      reportedLingerKeys.clear();
      reportedFlushKeys.clear();
      actions.cancelReply();
      actions.queue.clear();
      actions.clearUserRelationOverrides();
      translationCtrl.reset();
      revealedTweets.clear();
      releaseExploreOverlay();
      resetCachedRelayEnv();
      resetXwebQueryClientCache();
      lastNativeSensitiveAllowed = false;
      deactivate({ restoreWindowScroll: false });
      timelineSessions.clear();
      likesAnchors.clear();
      pendingShellHandoff = null;
      clearScrollTransition();
      store.reset({ feedKey: '', accountUid: getLoggedInUserId() || '' });
      layout.clearHeightCache();
    };

    const onRouteChange = () => {
      actions.cancelReply();
      const effLoc = getEffectiveMasonryLocation();
      if (effLoc.isOverlay) {
        // Native overlay modal (compose, reply, lists, report, analytics, etc.) over current page:
        // pause any playing Masonry videos immediately and preserve active view without teardown.
        media.pauseAll();
        if (activeMode === 'likes' && isActiveForLikes() && activeLikesCtx?.hostEl?.isConnected) {
          return;
        }
        if (activeMode === 'timeline' && activeTimelineCtx?.hostEl?.isConnected) {
          const overlayTlRoute = resolveTimelineRoute();
          if (
            overlayTlRoute &&
            overlayTlRoute.feedKey === activeTimelineCtx.feedKey &&
            state.config.enableMasonryFeed &&
            isPageEnabled(overlayTlRoute.pageKey)
          ) {
            return;
          }
        }
      } else if (activeMode === 'timeline' && view.isMounted()) {
        // Returning from a native overlay modal onto the same Masonry timeline: resume video evaluation.
        media.scheduleEvaluate({ immediate: true });
      }
      revealedTweets.clear();
      clearTransientRecovery();
      failedSections = new WeakMap();
      if (!isExploreForYouRoute()) releaseExploreOverlay();
      if (!activeMode && !transitionState && !state.config.enableMasonryFeed) return;
      const targetMeta = resolveTargetShellMeta();
      const targetEnabled = Boolean(
        targetMeta &&
          targetMeta.accountUid &&
          state.config.enableMasonryFeed &&
          isPageEnabled(targetMeta.pageKey) &&
          !isActiveForLikes()
      );
      const currentShellKey =
        activeMode === 'timeline' && activeTimelineCtx?.route
          ? activeTimelineCtx.route.shellKey || buildMasonryShellKey(activeTimelineCtx.route)
          : activeMode === 'likes' && activeLikesCtx?.route
            ? buildMasonryShellKey({
                kind: 'likes',
                handle: activeLikesCtx.route.handle,
                accountUid: String(state.inlineLikes.accountUid || getLoggedInUserId() || ''),
              })
            : '';

      if (activeMode === 'likes' && !isActiveForLikes()) {
        const keepCanvas = targetEnabled;
        if (keepCanvas) captureShellHandoff();
        deactivate({ restoreWindowScroll: false, preserveCanvas: keepCanvas, nextFeedKey: targetMeta?.feedKey || '' });
        if (keepCanvas) beginShellTransition(targetMeta, { mode: 'cross-shell' });
      } else if (activeMode === 'timeline') {
        if (isActiveForLikes()) {
          captureShellHandoff();
          deactivate({ restoreWindowScroll: false, preserveCanvas: true });
          setTransitioningClass(true);
        } else if (!targetEnabled) {
          invalidateRequests('');
          deactivate({ restoreWindowScroll: false });
        } else if (currentShellKey && currentShellKey === targetMeta.shellKey) {
          // Same-shell navigation (e.g. Profile Posts <-> Replies, or fast A -> B -> A return to original shell)
          const tlRoute = resolveTimelineRoute();
          if (tlRoute && !tlRoute.pending) {
            if (activeTimelineCtx && activeTimelineCtx.feedKey === tlRoute.feedKey && view.isMounted()) {
              clearTransitionState();
            } else if (activeTimelineCtx && activeTimelineCtx.feedKey !== tlRoute.feedKey) {
              invalidateRequests(tlRoute.feedKey);
              beginFeedTransition(tlRoute, { mode: 'same-shell' });
            }
          }
        } else {
          beginShellTransition(targetMeta, { mode: 'cross-shell' });
        }
      } else if (transitionState) {
        if (isActiveForLikes()) {
          clearTransitionState({ keepClass: true });
        } else if (!targetEnabled) {
          invalidateRequests('');
          deactivate({ restoreWindowScroll: false });
        } else if (
          transitionState.targetShellKey !== targetMeta.shellKey ||
          (targetMeta.feedKey && transitionState.feedKey && transitionState.feedKey !== targetMeta.feedKey)
        ) {
          beginShellTransition(targetMeta, { mode: transitionState.mode === 'cold-entry' ? 'cold-entry' : 'cross-shell' });
        }
      } else if (targetEnabled && isSupportedFrontend()) {
        // Cold entry into a Masonry-enabled route (returning from Tweet detail / Explore / Notifications):
        // Prepare styles now and hand over wide canvas atomically on target DOM swap without distorting outgoing page.
        beginShellTransition(targetMeta, { mode: 'cold-entry' });
      } else if (!targetMeta) {
        invalidateRequests('');
        setTransitioningClass(false);
        removeTimelineHost();
        sectionGuard.release();
      }
    };

    const onConfigChange = (changedKey) => {
      if (
        changedKey === 'autoShowSensitiveContent' ||
        changedKey === 'language' ||
        changedKey === 'enableCopyBtn' ||
        changedKey === 'enableMediaDownloadBtn' ||
        changedKey === 'hiddenTweetButtons' ||
        changedKey === 'forceMaxMediaQuality' ||
        changedKey === 'all'
      ) {
        if (changedKey === 'autoShowSensitiveContent' || changedKey === 'all') revealedTweets.clear();
        if (view.isMounted()) deactivate({ restoreWindowScroll: true });
        if (isInlineLikesViewRequested()) {
          closeInlineLikesImageLightbox(true);
          const feed = document.getElementById('xenh-profile-likes-feed');
          if (feed) {
            unloadInlineLikesVideosIn(feed);
            feed.replaceChildren();
          }
          renderInlineLikesFeed(parseProfileRoute());
        } else if (state.config.enableMasonryFeed) syncTimelinePage();
        if (changedKey !== 'all') return;
      }
      if (changedKey === 'enableMasonryFeed' || changedKey === 'masonryPages' || changedKey === 'all') {
        invalidateRequests();
        clearTransientRecovery();
        failedSections = new WeakMap();
        if (changedKey === 'enableMasonryFeed' || changedKey === 'all') {
          // Discard cached sessions on Masonry toggle so re-enabling always hydrates the latest native feed
          timelineSessions.clear();
          if (!state.config.enableMasonryFeed) {
            classicSeenByUid.clear();
            mutedAuthorIdsByAccount.clear();
            store.clearConfirmedPolls?.();
          }
        } else if (changedKey === 'masonryPages') {
          for (const [fk, s] of Array.from(timelineSessions.entries())) {
            if (s && s.pageKey && !isPageEnabled(s.pageKey)) timelineSessions.delete(fk);
          }
          if (!isPageEnabled('home')) classicSeenByUid.clear();
        }
        if (!state.config.enableMasonryFeed) {
          deactivate({ restoreWindowScroll: true });
        } else if (activeMode === 'likes' && !isPageEnabled('profile')) {
          deactivate({ restoreWindowScroll: true });
        } else if (
          activeMode === 'timeline' &&
          activeTimelineCtx &&
          activeTimelineCtx.route &&
          !isPageEnabled(activeTimelineCtx.route.pageKey)
        ) {
          deactivate({ restoreWindowScroll: true });
        }
        if (isInlineLikesViewRequested()) {
          const r = parseProfileRoute();
          if (r) renderInlineLikesFeed(r);
        } else {
          syncTimelinePage();
        }
      } else if (
        changedKey === 'masonryColumns' ||
        changedKey === 'masonryCardWidth' ||
        changedKey === 'masonryCanvasMode'
      ) {
        if (view.isMounted()) {
          view.scheduleReflow();
        }
      } else if (
        changedKey === 'hiddenSidebarItems' ||
        changedKey === 'hideNavControlPanelEntry'
      ) {
        if (view.isMounted()) {
          view.syncNavExpandedWidth();
        }
      } else if (changedKey === 'profileLikesAutoplayVideos') {
        if (view.isMounted()) media.scheduleEvaluate({ immediate: true });
      } else if (changedKey === 'hideBlockedTweetsInDom' || changedKey === 'all') {
        store.refreshBlockedFilter();
      }
    };

    return {
      isActiveForLikes,
      wantsRouteMasonry,
      viewerRevision: store.revision,
      refreshBlockedFilter: () => store.refreshBlockedFilter(),
      syncAllMuteState: (muted) => media.syncAllMuteState(muted),
      toggleLegacy: (model, kind, render) =>
        actions.queue.toggle(model.tweetId, kind === 'Like' ? 'favorited' : 'bookmarked', model, render),
      isMounted: () => view.isMounted(),
      isMountedForLikes: () => activeMode === 'likes' && view.isMounted(),
      isAwaitingShell: () => Boolean(transitionState && transitionState.phase === 'await-shell'),
      needsImmediateSync: () => {
        if (!state.config.enableMasonryFeed && !activeMode && !transitionState) return false;
        if (transitionState) return true;
        if (document.documentElement.classList.contains('xenh-masonry-transitioning')) return true;
        if (!view.isMounted()) return true;
        if (
          activeMode === 'timeline' &&
          activeTimelineCtx &&
          activeTimelineCtx.nativeSec &&
          !activeTimelineCtx.nativeSec.isConnected
        ) {
          return true;
        }
        return false;
      },
      syncShellDecorations: () => {
        if (view.isMounted() || document.documentElement.classList.contains('xenh-masonry-wide-std')) {
          view.syncShellDecorations();
        }
      },
      isFreshLikesSync,
      wantsObserveGqlUrl,
      wantsObserveMutationUrl,
      augmentHomeSeenTweetIds,
      confirmHomeSeenTweetIds,
      beginRequest,
      observeGqlResponse,
      observeMutationResponse,
      onTimelineNetworkStatus,
      syncLikes,
      syncTimelinePage,
      syncProfileMediaPage: syncTimelinePage,
      captureShellHandoff,
      deactivate,
      setMasonryEnabled,
      onAccountChange,
      onRouteChange,
      onConfigChange,
      getDebugStats: () => {
        const activeSess =
          activeMode === 'timeline' && activeTimelineCtx
            ? timelineSessions.get(activeTimelineCtx.feedKey)
            : null;
        return {
          active: view.isMounted(),
          activeMode,
          routeKind: activeTimelineCtx && activeTimelineCtx.route ? activeTimelineCtx.route.kind : '',
          homeTab: activeTimelineCtx && activeTimelineCtx.route ? activeTimelineCtx.route.homeTab || '' : '',
          cachedSessions: timelineSessions.size,
          pendingTopCount: activeSess && Array.isArray(activeSess.pendingTopItems) ? activeSess.pendingTopItems.length : 0,
          timelineCooldownUntil: getTimelineCooldownUntil(getLoggedInUserId()),
          store: {
            feedKey: store.getFeedKey(),
            allCount: store.getAllCount(),
            mediaCount: store.getMediaCount(),
            version: store.getVersion(),
            meta: store.getMeta(),
          },
          view: view.getDebugStats(),
        };
      },
    };
  }


  const masonryFeature = createMasonryFeature();
  return {
    masonryFeature,
    resolveMasonryScrollerEl,
  };
}

const masonryLibApi = Object.freeze({
  apiVersion: LIB_API_VERSION,
  version: LIB_VERSION,
  buildMasonryCss,
  createMasonrySubsystem,
});

// Fallback publication ONLY into verified isolated sandbox scopes (strictly distinct from page unsafeWindow).
// Uses a separate symbol from the private lexical binding `const __XENH_MASONRY_LIB_PRIVATE__` above so global
// properties can never collide with or spoof the private lexical channel. Fails closed if blocked.
const pageUnsafe = typeof unsafeWindow !== 'undefined' ? unsafeWindow : null;
if (pageUnsafe) {
  const scopes = [];
  try {
    if (typeof window !== 'undefined' && window && window !== pageUnsafe) scopes.push(window);
  } catch (_) {}
  try {
    if (
      typeof globalThis !== 'undefined' &&
      globalThis &&
      globalThis !== pageUnsafe &&
      !scopes.includes(globalThis)
    ) {
      scopes.push(globalThis);
    }
  } catch (_) {}
  const markSandboxBlocked = (scope) => {
    try {
      Object.defineProperty(scope, '__XENH_MASONRY_SANDBOX_BLOCKED__', {
        value: true,
        writable: false,
        enumerable: false,
        configurable: false,
      });
    } catch (_) {}
  };
  for (const scope of scopes) {
    let existing = null;
    try {
      existing = Object.getOwnPropertyDescriptor(scope, '__XENH_MASONRY_SANDBOX_LIB__');
    } catch (_) {
      markSandboxBlocked(scope);
      continue;
    }
    if (existing && !existing.configurable) {
      markSandboxBlocked(scope);
      continue;
    }
    try {
      Object.defineProperty(scope, '__XENH_MASONRY_SANDBOX_LIB__', {
        value: masonryLibApi,
        writable: false,
        enumerable: false,
        configurable: true,
      });
    } catch (_) {
      markSandboxBlocked(scope);
    }
  }
}

return masonryLibApi;
})();
