#!/usr/bin/env node
/**
 * One-command intake helper for adding a new game from Blake's Projects into BlakeGames.
 * Usage:
 *   npm run add-game -- "/Users/lilly/Documents/Blake Projects/my-new-game" --id my-new-game --title "My New Game"
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
if (!args.length || args.includes('--help')) {
  console.log('Usage: npm run add-game -- "<source-folder>" [--id slug] [--title "Game Title"] [--category 3d]');
  process.exit(0);
}

const sourceDir = path.resolve(args[0]);
const getFlag = (name, fallback) => {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

if (!fs.existsSync(sourceDir)) {
  console.error(`Source directory not found: ${sourceDir}`);
  process.exit(1);
}

const slug = getFlag(
  '--id',
  path.basename(sourceDir).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
);
const title = getFlag('--title', path.basename(sourceDir));
const category = getFlag('--category', '3d');
const repoRoot = process.cwd();
const destDir = path.join(repoRoot, slug);
const CLOUDFLARE_LIMIT_BYTES = 24 * 1024 * 1024;

fs.mkdirSync(destDir, { recursive: true });

// 1. Copy files, converting heavy .wav/.mp4 audio tracks to compact .m4a on macOS when possible
const oversized = [];
const copied = [];

function walkAndCopy(src, dst) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.DS_Store' || entry.name === '.git' || entry.name === 'node_modules') continue;
    const sPath = path.join(src, entry.name);
    const dPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(dPath, { recursive: true });
      walkAndCopy(sPath, dPath);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    const stat = fs.statSync(sPath);

    if ((ext === '.wav' || ext === '.mp4') && stat.size > 150_000 && process.platform === 'darwin') {
      const m4aPath = dPath.slice(0, -ext.length) + '.m4a';
      try {
        execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', sPath, m4aPath], { stdio: 'ignore' });
        copied.push(path.relative(repoRoot, m4aPath));
        continue;
      } catch {
        // Fallback to raw copy
      }
    }

    fs.copyFileSync(sPath, dPath);
    copied.push(path.relative(repoRoot, dPath));
    if (stat.size >= CLOUDFLARE_LIMIT_BYTES) {
      oversized.push({ file: path.relative(repoRoot, dPath), mb: (stat.size / 1024 / 1024).toFixed(1) });
    }
  }
}

walkAndCopy(sourceDir, destDir);

// 2. Patch index.html for mobile viewport, self-hosted Three.js, telemetry.js, and touch-controls.js
const indexPath = path.join(destDir, 'index.html');
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');
  if (!html.includes('data-game=')) {
    html = html.replace(/<html([^>]*)>/i, `<html$1 data-game="${slug}">`);
  }
  if (!html.includes('viewport-fit=cover')) {
    html = html.replace(
      /<meta[^>]*name=["']viewport["'][^>]*>/i,
      '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />'
    );
  }
  html = html.replace(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js/g, '../vendor/three-r128.min.js');
  html = html.replace(/https:\/\/(?:unpkg\.com|cdn\.jsdelivr\.net\/npm)\/three@0\.160\.0\/build\/three\.module\.js/g, '../vendor/three-0.160.module.js');
  if (!html.includes('telemetry.js')) {
    html = html.replace(/<\/head>/i, '  <script defer src="../telemetry.js"></script>\n</head>');
  }
  if (!html.includes('touch-controls.js')) {
    html = html.replace(/<\/body>/i, `  <script src="../touch-controls.js" data-touch-game="${slug}"></script>\n</body>`);
  }
  fs.writeFileSync(indexPath, html, 'utf8');
}

// 3. Register in games.json if not already present
const manifestPath = path.join(repoRoot, 'games.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
if (!manifest.games.some((g) => g.id === slug)) {
  const nextNum = manifest.games.reduce((m, g) => Math.max(m, g.number || 0), 0) + 1;
  manifest.games.push({
    id: slug,
    number: nextNum,
    title,
    titleRegex: title,
    href: oversized.length ? `https://ryanmerrillmba.github.io/BlakeGames/${slug}/` : `${slug}/index.html`,
    localPath: oversized.length ? null : `/${slug}/index.html`,
    hosting: oversized.length ? 'gh-pages' : 'cloudflare',
    categories: [category],
    isNew: true,
    hasTouchControls: !oversized.length,
    expectedTouchBtn: oversized.length ? null : 'btn-action',
    surfaceSelector: 'canvas',
    description: `Play ${title} in Blake's Arcade!`,
  });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

console.log(`✅ Imported ${copied.length} files into ${slug}/ and registered in games.json.`);
if (oversized.length) {
  console.warn('⚠️ Files over Cloudflare Pages 24 MiB threshold detected (deploy binary files to gh-pages):');
  oversized.forEach((f) => console.warn(`   - ${f.file} (${f.mb} MiB)`));
}
console.log('Next steps: add a card in index.html, check touch-controls.js config, and run: npm run lint && npm test');
