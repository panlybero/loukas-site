#!/usr/bin/env node
/**
 * Windows- & Unix-safe helper to fast-forward the local main branch to origin/main
 * without risking uncommitted changes or trapping a non-technical user in a rebase conflict.
 */
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(cmd) {
  return execSync(cmd, {
    cwd: rootDir,
    encoding: 'utf-8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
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
    run('git pull --ff-only origin main');
    console.log('✅ Synced local main with latest live website.');
  } else {
    console.log(`ℹ️ Currently on branch "${branch}". Fetched origin/main.`);
  }
} catch (err) {
  console.error('⚠️ Could not fast-forward main:', err.stderr?.toString() || err.message);
  process.exit(1);
}
