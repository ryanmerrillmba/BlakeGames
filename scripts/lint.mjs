#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const IGNORED_DIRS = new Set(['.git', 'node_modules', 'vendor', 'test-results', 'playwright-report', '.playwright']);
const CLOUDFLARE_MAX_BYTES = 25 * 1024 * 1024;

const errors = [];
let jsChecked = 0;
let inlineScriptsChecked = 0;
let filesSized = 0;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function checkSyntax(filePath, label = path.relative(ROOT, filePath)) {
  try {
    execFileSync(process.execPath, ['--check', filePath], { stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (err) {
    const detail = (err.stderr || err.message || '').toString().trim().split('\n').slice(0, 4).join(' | ');
    errors.push(`JS syntax error in ${label}: ${detail}`);
  }
}

function checkInlineScripts(htmlPath, tmpDir) {
  const rel = path.relative(ROOT, htmlPath);
  const html = fs.readFileSync(htmlPath, 'utf8');
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  let index = 0;
  while ((match = scriptRe.exec(html)) !== null) {
    const attrs = match[1] || '';
    const code = match[2] || '';
    if (/\bsrc\s*=/.test(attrs)) continue;
    if (/type\s*=\s*["'](?:importmap|application\/(?:ld\+)?json)["']/i.test(attrs)) continue;
    if (!code.trim()) continue;

    index += 1;
    inlineScriptsChecked += 1;
    const isModule = /type\s*=\s*["']module["']/i.test(attrs);
    const ext = isModule ? '.mjs' : '.cjs';
    const tmpFile = path.join(tmpDir, `${rel.replace(/[^\w.-]+/g, '_')}_${index}${ext}`);
    fs.writeFileSync(tmpFile, code, 'utf8');
    checkSyntax(tmpFile, `${rel} <script #${index}>`);
  }
}

// 1. Walk repo: check file sizes (< 25 MiB Cloudflare limit) & syntax-check all .js/.mjs files
const allFiles = walk(ROOT);
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'blakegames-lint-'));

try {
  for (const file of allFiles) {
    const rel = path.relative(ROOT, file);
    const stat = fs.statSync(file);
    filesSized += 1;

    if (stat.size > CLOUDFLARE_MAX_BYTES) {
      const mb = (stat.size / (1024 * 1024)).toFixed(2);
      errors.push(`File exceeds Cloudflare Pages 25 MiB limit: ${rel} (${mb} MiB)`);
    }

    if (file.endsWith('.js') || file.endsWith('.mjs')) {
      jsChecked += 1;
      checkSyntax(file);
    }
  }

  // 2. Validate core JSON files
  let gamesManifest = null;
  for (const jsonRel of ['games.json', 'manifest.webmanifest', 'package.json']) {
    const full = path.join(ROOT, jsonRel);
    try {
      const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
      if (jsonRel === 'games.json') gamesManifest = parsed;
    } catch (err) {
      errors.push(`Invalid JSON in ${jsonRel}: ${err.message}`);
    }
  }

  // 3. Check homepage & every local game HTML: inline <script> syntax + required mobile/telemetry tags
  const rootHtmlPath = path.join(ROOT, 'index.html');
  const rootHtml = fs.readFileSync(rootHtmlPath, 'utf8');
  checkInlineScripts(rootHtmlPath, tmpDir);

  if (gamesManifest && Array.isArray(gamesManifest.games)) {
    const seenIds = new Set();
    for (const game of gamesManifest.games) {
      if (!game.id || seenIds.has(game.id)) {
        errors.push(`Duplicate or missing game id in games.json: ${game.id}`);
      }
      seenIds.add(game.id);

      if (!rootHtml.includes(`href="${game.href}"`)) {
        errors.push(`Homepage index.html is missing Play link for ${game.id} (${game.href})`);
      }

      if (!game.localPath) continue;
      const htmlPath = path.join(ROOT, game.localPath.replace(/^\/+/, ''));
      if (!fs.existsSync(htmlPath)) {
        errors.push(`Missing local game HTML for ${game.id}: ${game.localPath}`);
        continue;
      }

      const html = fs.readFileSync(htmlPath, 'utf8');
      if (!html.includes('viewport-fit=cover')) {
        errors.push(`${game.id}: missing viewport-fit=cover in ${game.localPath}`);
      }
      if (!/telemetry\.js/.test(html)) {
        errors.push(`${game.id}: missing telemetry.js script in ${game.localPath}`);
      }
      if (game.hasTouchControls && !/touch-controls\.js/.test(html)) {
        errors.push(`${game.id}: hasTouchControls=true but missing touch-controls.js in ${game.localPath}`);
      }
      checkInlineScripts(htmlPath, tmpDir);
    }
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

if (errors.length > 0) {
  console.error(`\n❌ Lint failed with ${errors.length} issue(s):\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `✅ Lint passed: ${jsChecked} JS/MJS files, ${inlineScriptsChecked} inline HTML scripts, 3 JSON manifests, and ${filesSized} files verified (< 25 MiB).`
);
