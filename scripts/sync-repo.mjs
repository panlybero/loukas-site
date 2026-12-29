#!/usr/bin/env node
/**
 * Windows- & Unix-safe helper to sync the local main branch with origin/main
 * without risking uncommitted changes.
 */
import { execSync } from 'node:child_process';

function run(cmd) {
  return execSync(cmd, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

try {
  const status = run('git status --porcelain');
  if (status) {
    console.log('ℹ️ Local uncommitted edits detected — skipping pull so your work is preserved.');
    process.exit(0);
  }

  const branch = run('git rev-parse --abbrev-ref HEAD');
  run('git fetch origin main');

  if (branch === 'main') {
    run('git pull --rebase origin main');
    console.log('✅ Synced local main with latest live website.');
  } else {
    console.log(`ℹ️ Currently on branch "${branch}". Fetched origin/main.`);
  }
} catch (err) {
  console.error('⚠️ Could not sync with GitHub:', err.stderr?.toString() || err.message);
  process.exit(1);
}
