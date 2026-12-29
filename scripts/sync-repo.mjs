#!/usr/bin/env node
/**
 * Smart, Windows- & Unix-safe self-healing sync script.
 *
 * Automatically:
 *  1. Fetches latest origin/main (and prunes deleted remote branches).
 *  2. If the working tree is clean:
 *     - Switches back to `main` if stuck on a stale/merged feature branch (and cleans up merged local branches).
 *     - Fast-forwards `main` to `origin/main`.
 *     - Runs `npm ci` automatically if `package-lock.json` changed in the pull.
 *  3. Syncs the private agent configuration repo (panlybero/loukas-site-agent) into `.agents/`
 *     and copies `.agents/AGENTS.md` -> `AGENTS.md` (both gitignored in this public repo).
 *  4. If the working tree has uncommitted edits:
 *     - Never overwrites or discards local work; reports what changed and whether origin/main is ahead.
 *  5. Non-fatally checks if there are any open PRs waiting for review so the agent has full context.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AGENT_REPO = process.env.AGENT_CONFIG_REPO || 'panlybero/loukas-site-agent';
const agentDir = path.join(rootDir, '.agents');

function run(cmd, { cwd = rootDir, inherit = false } = {}) {
  return (
    execSync(cmd, {
      cwd,
      encoding: 'utf-8',
      stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    })?.trim() ?? ''
  );
}

function tryRun(cmd, { cwd = rootDir } = {}) {
  try {
    return { ok: true, out: run(cmd, { cwd }) };
  } catch (err) {
    return { ok: false, out: (err.stderr || err.message || '').toString().trim() };
  }
}

function reportOpenPrs() {
  const res = tryRun('gh pr list --state open --json number,title,headRefName,author --limit 5');
  if (!res.ok || !res.out) return;
  try {
    const prs = JSON.parse(res.out);
    if (Array.isArray(prs) && prs.length > 0) {
      console.log(`ℹ️ Open proposals waiting on GitHub (${prs.length}):`);
      for (const pr of prs) {
        console.log(`   - #${pr.number}: ${pr.title} (branch: ${pr.headRefName})`);
      }
    }
  } catch {
    // Ignore if gh CLI is not authenticated
  }
}

function cleanupStaleBranches() {
  const branchesRes = tryRun('git branch --format="%(refname:short)"');
  if (!branchesRes.ok || !branchesRes.out) return;
  for (const raw of branchesRes.out.split(/\r?\n/)) {
    const b = raw.replace(/^"|"$/g, '').trim();
    if (!b || b === 'main') continue;
    const remoteExists = tryRun(`git ls-remote --exit-code --heads origin "${b}"`).ok;
    const isMerged = tryRun(`git merge-base --is-ancestor "${b}" origin/main`).ok;
    if (!remoteExists || isMerged) {
      tryRun(`git branch -D "${b}"`);
    }
  }
}

function syncPrivateAgentConfig() {
  const agentGitDir = path.join(agentDir, '.git');
  let synced = false;

  if (fs.existsSync(agentGitDir)) {
    const pullRes = tryRun('git pull --ff-only origin main', { cwd: agentDir });
    if (pullRes.ok) {
      synced = true;
    } else {
      console.log('ℹ️ Could not refresh private agent config (keeping existing local copy).');
    }
  } else {
    // Remove any non-git leftover .agents folder before cloning cleanly
    if (fs.existsSync(agentDir)) {
      fs.rmSync(agentDir, { recursive: true, force: true });
    }
    const cloneRes = tryRun(`gh repo clone ${AGENT_REPO} .agents`);
    if (cloneRes.ok) {
      synced = true;
    } else {
      console.log('ℹ️ Private agent config repo not accessible on this machine — skipping.');
      return;
    }
  }

  const srcAgentsMd = path.join(agentDir, 'AGENTS.md');
  const dstAgentsMd = path.join(rootDir, 'AGENTS.md');
  if (fs.existsSync(srcAgentsMd)) {
    fs.copyFileSync(srcAgentsMd, dstAgentsMd);
  }
  if (synced) {
    console.log('✅ Synced private agent rules and skills.');
  }
}

function main() {
  const fetchRes = tryRun('git fetch origin --prune');
  if (!fetchRes.ok) {
    console.error('⚠️ Could not reach GitHub to check for updates:', fetchRes.out);
    process.exit(1);
  }

  const branch = run('git rev-parse --abbrev-ref HEAD');
  const status = run('git status --porcelain');

  if (status) {
    const behind = Number(tryRun('git rev-list --count HEAD..origin/main').out || '0');
    console.log('ℹ️ Uncommitted local edits detected — leaving your local work untouched.');
    if (behind > 0) {
      console.log(
        `ℹ️ Note: The live website has ${behind} newer update(s) on origin/main. Ask the user whether to keep working on their local edits or discard them to load the latest live version.`,
      );
    }
    syncPrivateAgentConfig();
    reportOpenPrs();
    process.exit(0);
  }

  if (branch !== 'main') {
    const remoteExists = tryRun(`git ls-remote --exit-code --heads origin "${branch}"`).ok;
    const isMerged = tryRun(`git merge-base --is-ancestor HEAD origin/main`).ok;
    if (!remoteExists || isMerged) {
      console.log(`ℹ️ Previous branch "${branch}" is already finished — switching back to main.`);
      run('git checkout main');
    } else {
      console.log(`ℹ️ Currently on active unpublished/open branch "${branch}" (not switching away).`);
      syncPrivateAgentConfig();
      reportOpenPrs();
      process.exit(0);
    }
  }

  const prevHead = run('git rev-parse HEAD');
  const pullRes = tryRun('git pull --ff-only origin main');
  if (!pullRes.ok) {
    console.error('⚠️ Local main diverged from origin/main (cannot fast-forward):', pullRes.out);
    console.error('   Ask the user before resetting or rebasing, or contact Panos.');
    process.exit(1);
  }

  const newHead = run('git rev-parse HEAD');
  cleanupStaleBranches();

  if (prevHead !== newHead) {
    const changedFiles = tryRun(`git diff --name-only ${prevHead} ${newHead}`).out;
    console.log('✅ Pulled the latest live website updates from GitHub.');
    if (changedFiles.split(/\r?\n/).some((f) => f.trim() === 'package-lock.json')) {
      console.log('📦 Dependencies changed in the latest update — running npm ci automatically...');
      run('npm ci', { inherit: true });
    }
  } else {
    console.log('✅ Already up to date with the latest live website.');
  }

  syncPrivateAgentConfig();
  reportOpenPrs();
}

main();
