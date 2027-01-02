#!/usr/bin/env node
'use strict';

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const LIB_PATH = path.join(ROOT_DIR, 'libs', 'x-enhancer-masonry.lib.js');
const MAIN_PATH = path.join(ROOT_DIR, 'x-enhancer.user.js');

const DEFAULT_PORT = 48291;
const argPortIdx = process.argv.indexOf('--port');
const cliPort = argPortIdx !== -1 ? Number(process.argv[argPortIdx + 1]) : NaN;
const envPort = Number(process.env.PORT);
const PORT = Number.isInteger(cliPort) && cliPort > 0 && cliPort < 65536
  ? cliPort
  : Number.isInteger(envPort) && envPort > 0 && envPort < 65536
    ? envPort
    : DEFAULT_PORT;

const HOST = '127.0.0.1';

const META_RE = /\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==/;

function extractMetaBlock(src) {
  const m = src.match(META_RE);
  return m ? m[0] : '';
}

function stripMetaBlock(src) {
  return src.replace(META_RE, '').trimStart();
}

function parseMetaLines(metaBlock) {
  const entries = [];
  for (const line of metaBlock.split(/\r?\n/)) {
    const m = line.match(/^\/\/\s*@([^\s]+)(?:\s+(.*))?$/);
    if (m) {
      entries.push({ key: m[1], value: (m[2] || '').trim() });
    }
  }
  return entries;
}

function buildDevBundle(baseUrl) {
  const libStat = fs.statSync(LIB_PATH);
  const mainStat = fs.statSync(MAIN_PATH);
  const libSrc = fs.readFileSync(LIB_PATH, 'utf8');
  const mainSrc = fs.readFileSync(MAIN_PATH, 'utf8');

  const mainMeta = parseMetaLines(extractMetaBlock(mainSrc));
  const libMeta = parseMetaLines(extractMetaBlock(libSrc));

  const mainVersion = mainMeta.find((e) => e.key === 'version')?.value || '0.0.0';
  const libVersion = libMeta.find((e) => e.key === 'version')?.value || '0.0.0';
  const maxMtimeMs = Math.max(libStat.mtimeMs, mainStat.mtimeMs);
  const buildStamp = Math.floor(maxMtimeMs / 1000);
  const devVersion = `${mainVersion}.${buildStamp}`;
  const scriptUrl = `${baseUrl}/x-enhancer.dev.user.js`;

  const PASSTHROUGH_KEYS = new Set([
    'icon',
    'match',
    'include',
    'exclude',
    'run-at',
    'noframes',
    'grant',
    'connect',
  ]);

  const headerLines = [
    '// ==UserScript==',
    '// @name               X (Twitter) Enhancer Suite [Local Dev]',
    '// @name:zh-CN         X (Twitter) 实用增强套件 [本地调试]',
    '// @namespace          https://local.dev/x-enhancer',
    `// @version            ${devVersion}`,
    '// @description        Local development bundle (x-enhancer.user.js + libs/x-enhancer-masonry.lib.js)',
    `// @updateURL          ${scriptUrl}`,
    `// @downloadURL        ${scriptUrl}`,
  ];

  for (const { key, value } of mainMeta) {
    if (!PASSTHROUGH_KEYS.has(key)) continue;
    headerLines.push(value ? `// @${key.padEnd(18)} ${value}` : `// @${key}`);
  }
  headerLines.push('// ==/UserScript==');

  const libBody = stripMetaBlock(libSrc);
  const mainBody = stripMetaBlock(mainSrc);

  // Wrap both files inside one lexical closure, matching Greasy Fork @require semantics
  const code = `${headerLines.join('\n')}\n\n(function () {\n${libBody}\n\n${mainBody}\n})();\n`;

  return {
    code,
    devVersion,
    mainVersion,
    libVersion,
    versionMatch: mainVersion === libVersion,
    libBytes: Buffer.byteLength(libSrc, 'utf8'),
    mainBytes: Buffer.byteLength(mainSrc, 'utf8'),
    bundleBytes: Buffer.byteLength(code, 'utf8'),
    libMtime: new Date(libStat.mtimeMs).toLocaleString(),
    mainMtime: new Date(mainStat.mtimeMs).toLocaleString(),
  };
}

function renderStatusHtml(info, baseUrl) {
  const kb = (b) => `${(b / 1024).toFixed(1)} KB`;
  const scriptUrl = `${baseUrl}/x-enhancer.dev.user.js`;
  const statusBadge = info.versionMatch
    ? '<span class="badge ok">版本一致 (' + info.mainVersion + ')</span>'
    : '<span class="badge warn">版本不一致 (主脚本 ' + info.mainVersion + ' / 库 ' + info.libVersion + ')</span>';

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>X Enhancer 本地调试服务</title>
<style>
  :root { color-scheme: dark; }
  body { margin: 0; font: 14px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f1419; color: #e7e9ea; display: flex; justify-content: center; padding: 40px 20px; }
  .card { width: 100%; max-width: 680px; background: #16181c; border: 1px solid #2f3336; border-radius: 16px; padding: 28px; box-sizing: border-box; }
  h1 { margin: 0 0 8px; font-size: 20px; }
  .sub { margin: 0 0 20px; color: #71767b; }
  .btn { display: inline-block; padding: 11px 22px; border-radius: 9999px; background: #1d9bf0; color: #fff; font-weight: 700; text-decoration: none; font-size: 15px; }
  .btn:hover { background: #1a8cd8; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-left: 8px; vertical-align: middle; }
  .badge.ok { background: rgba(0, 186, 124, 0.16); color: #00ba7c; }
  .badge.warn { background: rgba(244, 33, 46, 0.16); color: #f4212e; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px; }
  th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid #2f3336; }
  th { color: #71767b; font-weight: 600; }
  code { background: #202327; padding: 2px 6px; border-radius: 6px; font-family: ui-monospace, Consolas, monospace; font-size: 12.5px; }
  ol { margin: 12px 0 0; padding-left: 20px; color: #c7ccd1; }
  li { margin: 6px 0; }
</style>
</head>
<body>
  <div class="card">
    <h1>X Enhancer 本地调试服务 ${statusBadge}</h1>
    <p class="sub">自动合并主脚本与瀑布视图配套库，每次访问都会读取磁盘最新代码，无需配置 <code>file:///</code> 权限。</p>

    <a class="btn" href="${scriptUrl}">安装 / 更新本地调试脚本 (v${info.devVersion})</a>

    <table>
      <thead><tr><th>文件</th><th>大小</th><th>最后修改</th></tr></thead>
      <tbody>
        <tr><td><code>libs/x-enhancer-masonry.lib.js</code></td><td>${kb(info.libBytes)}</td><td>${info.libMtime}</td></tr>
        <tr><td><code>x-enhancer.user.js</code></td><td>${kb(info.mainBytes)}</td><td>${info.mainMtime}</td></tr>
        <tr><td><strong>合并输出 (<code>x-enhancer.dev.user.js</code>)</strong></td><td><strong>${kb(info.bundleBytes)}</strong></td><td><code>v${info.devVersion}</code></td></tr>
      </tbody>
    </table>

    <ol>
      <li>先在 Tampermonkey 中暂时关闭 Greasy Fork 正式版脚本。</li>
      <li>点击上方蓝色按钮，在弹出的 Tampermonkey 页面点 <strong>「安装」</strong> 或 <strong>「重新安装」</strong>。</li>
      <li>之后每次改完本地代码（无论主脚本还是瀑布视图库），再点一次上方按钮（或在 Tampermonkey 里点 <strong>「检查用户脚本更新」</strong>）并刷新 X 页面即可。</li>
    </ol>
  </div>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const baseUrl = `http://${HOST}:${PORT}`;

  try {
    if (urlPath === '/x-enhancer.dev.user.js') {
      const info = buildDevBundle(baseUrl);
      res.writeHead(200, {
        'Content-Type': 'text/javascript; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
      });
      res.end(info.code);
      return;
    }

    if (urlPath === '/' || urlPath === '/index.html') {
      const info = buildDevBundle(baseUrl);
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(renderStatusHtml(info, baseUrl));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Failed to build dev bundle: ${err && err.message ? err.message : String(err)}`);
  }
});

server.listen(PORT, HOST, () => {
  const baseUrl = `http://${HOST}:${PORT}`;
  console.log(`[x-enhancer dev] Listening on ${baseUrl}`);
  console.log(`[x-enhancer dev] Install / Update URL: ${baseUrl}/x-enhancer.dev.user.js`);
});
