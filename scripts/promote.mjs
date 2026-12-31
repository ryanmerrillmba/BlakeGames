#!/usr/bin/env node
import { execFileSync } from 'node:child_process';

const target = process.argv[2];
if (target !== 'staging' && target !== 'main') {
  console.error('Usage: node scripts/promote.mjs <staging|main>');
  process.exit(1);
}

const head = target === 'staging' ? 'dev' : 'staging';
const base = target;

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();
}

try {
  run('git', ['fetch', 'origin', head, base]);
  const commits = run('git', ['log', '--oneline', `origin/${base}..origin/${head}`]);
  if (!commits) {
    console.log(`Nothing to promote: origin/${head} has no new commits ahead of origin/${base}.`);
    process.exit(0);
  }

  const existing = run('gh', ['pr', 'list', '--base', base, '--head', head, '--json', 'url', '-q', '.[0].url']);
  if (existing) {
    console.log(`Open PR already exists for ${head} -> ${base}:\n${existing}`);
    process.exit(0);
  }

  const commitLines = commits
    .split('\n')
    .slice(0, 20)
    .map((line) => `- ${line}`)
    .join('\n');

  const title =
    target === 'staging'
      ? `Promote dev → staging for human QA (${new Date().toISOString().slice(0, 10)})`
      : `Release staging → main (${new Date().toISOString().slice(0, 10)})`;

  const body =
    target === 'staging'
      ? [
          '## Promote `dev` → `staging` for Human QA',
          '',
          '- **Dev preview:** https://dev.blakegames.pages.dev/',
          '- **Staging preview (after merge):** https://staging.blakegames.pages.dev/',
          '',
          '### Commits Included',
          commitLines,
        ].join('\n')
      : [
          '## Human-Approved Release: `staging` → `main`',
          '',
          'Review on your phone/desktop at **https://staging.blakegames.pages.dev/** before clicking **Merge pull request**.',
          '',
          '### Staging QA Checklist',
          '- [ ] Tested on iPhone in portrait & landscape',
          '- [ ] Touch controls & buttons look clean with no overlaps',
          '- [ ] Audio, splash screens, and `🏠` / `🐛` buttons verified',
          '',
          '### Commits Included',
          commitLines,
        ].join('\n');

  const url = run('gh', ['pr', 'create', '--base', base, '--head', head, '--title', title, '--body', body]);
  console.log(`Created PR (${head} -> ${base}):\n${url}`);
} catch (err) {
  console.error(err.stderr || err.message || err);
  process.exit(1);
}
