#!/usr/bin/env node
/**
 * One-Pager Deck — Render Script
 *
 * Takes an authored poster HTML file and produces three deliverables:
 *   1. dist/one-pager.html  — fully self-contained (images + css url() inlined as base64)
 *   2. dist/one-pager.pdf   — single-page, exact poster size (for print/sharing)
 *   3. dist/one-pager.png   — high-resolution raster (2x), for Slack/slides/thumbnails
 *
 * Rendering is done by headless Chrome (already on the machine), so there is NO
 * npm dependency to install — we just drive the existing browser binary. This is
 * deliberately dependency-free so the skill works on a fresh machine.
 *
 * Usage:
 *   node render.js <poster.html> [--w 1000] [--h 1414] [--scale 2]
 *
 * The poster must declare its canvas size in CSS via `@page { size: <W>px <H>px }`
 * AND a fixed `.poster { width: <W>px; height: <H>px }`. Pass the same W/H here so
 * the PNG window and PDF page match the design exactly (default A4 portrait ratio).
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// ---- args ----
const args = process.argv.slice(2);
if (args.length === 0 || args[0].startsWith('--')) {
  console.error('usage: node render.js <poster.html> [--w 1000] [--h 1414] [--scale 2]');
  process.exit(2);
}
const srcPath = path.resolve(args[0]);
function flag(name, def) {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}

if (!fs.existsSync(srcPath)) {
  console.error('Source HTML not found: ' + srcPath);
  process.exit(1);
}

// Auto-detect canvas size from the poster's CSS so taller layouts "just work"
// without the caller having to remember to pass matching --w/--h. We look for
// `@page { size: <W>px <H>px }` first, then fall back to `.poster { ...height }`.
function detectCanvas(src) {
  const page = src.match(/@page\s*\{[^}]*size:\s*(\d+)px\s+(\d+)px/i);
  if (page) return { w: parseInt(page[1], 10), h: parseInt(page[2], 10) };
  const poster = src.match(/\.poster\s*\{[^}]*?height:\s*(\d+)px/i);
  const posterW = src.match(/\.poster\s*\{[^}]*?width:\s*(\d+)px/i);
  if (poster) return { w: posterW ? parseInt(posterW[1], 10) : 1000, h: parseInt(poster[1], 10) };
  return { w: 1000, h: 1414 };
}
const detected = detectCanvas(fs.readFileSync(srcPath, 'utf-8'));
const W = parseInt(flag('w', String(detected.w)), 10);
const H = parseInt(flag('h', String(detected.h)), 10);
const SCALE = flag('scale', '2');

const projectDir = path.dirname(srcPath);
const distDir = path.join(projectDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });

// ---- 1. inline local assets into a portable HTML ----
const MIME = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif',
};
function toDataUri(absPath) {
  const ext = path.extname(absPath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  return `data:${mime};base64,${fs.readFileSync(absPath).toString('base64')}`;
}
function resolveAndInline(urlPath) {
  if (/^(data:|https?:|#)/.test(urlPath)) return null; // leave remote/data/anchors
  const abs = path.resolve(projectDir, urlPath);
  if (fs.existsSync(abs)) {
    try { return toDataUri(abs); } catch (e) { /* fall through */ }
  }
  console.warn('  ! asset not found, left as-is: ' + urlPath);
  return null;
}

let html = fs.readFileSync(srcPath, 'utf-8');
// <img src="...">
html = html.replace(/(<img[^>]*\ssrc=)(["'])(.*?)\2/gi, (m, pre, q, url) => {
  const d = resolveAndInline(url);
  return d ? `${pre}${q}${d}${q}` : m;
});
// css url(...)
html = html.replace(/url\((['"]?)([^'")]+)\1\)/gi, (m, q, url) => {
  const d = resolveAndInline(url);
  return d ? `url(${q}${d}${q})` : m;
});

const portableHtml = path.join(distDir, 'one-pager.html');
fs.writeFileSync(portableHtml, html, 'utf-8');
console.log('  built ' + path.relative(projectDir, portableHtml));

// ---- 2 & 3. render PDF + PNG via headless Chrome ----
function findChrome() {
  const envPath = process.env.CHROME_PATH;
  const candidates = [
    envPath,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean);
  return candidates.find(p => { try { return fs.existsSync(p); } catch (e) { return false; } });
}
const chrome = findChrome();
if (!chrome) {
  console.error('No Chrome/Chromium/Edge binary found. Set CHROME_PATH to your browser.');
  console.error('The portable HTML was still written to ' + portableHtml);
  process.exit(1);
}

const fileUrl = 'file://' + portableHtml;
const pdfOut = path.join(distDir, 'one-pager.pdf');
const pngOut = path.join(distDir, 'one-pager.png');
const common = [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check',
];

// PDF: exact one-page size comes from the poster's CSS @page rule.
try {
  execFileSync(chrome, [
    ...common,
    '--no-pdf-header-footer',
    `--print-to-pdf=${pdfOut}`,
    fileUrl,
  ], { stdio: 'ignore' });
  console.log('  rendered ' + path.relative(projectDir, pdfOut));
} catch (e) {
  console.error('  PDF render failed: ' + e.message);
}

// PNG: window sized to the poster; 2x device scale for crisp text.
try {
  execFileSync(chrome, [
    ...common,
    `--screenshot=${pngOut}`,
    `--window-size=${W},${H}`,
    `--force-device-scale-factor=${SCALE}`,
    fileUrl,
  ], { stdio: 'ignore' });
  console.log('  rendered ' + path.relative(projectDir, pngOut) + ` (${W}x${H} @${SCALE}x)`);
} catch (e) {
  console.error('  PNG render failed: ' + e.message);
}

console.log('\n  Deliverables in ' + path.relative(process.cwd(), distDir) + '/:');
console.log('    one-pager.html  (portable, self-contained)');
console.log('    one-pager.pdf   (print-ready, single page)');
console.log('    one-pager.png   (high-res image)');
