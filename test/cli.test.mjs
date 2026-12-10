import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));

function makeRepository(t, initializeGit = true) {
  const cwd = mkdtempSync(join(tmpdir(), 'works-cli-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  if (initializeGit) {
    const result = spawnSync('git', ['init', '--quiet'], { cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  }
  return cwd;
}

function works(cwd, command, input = '') {
  return spawnSync(process.execPath, [cli, command], { cwd, encoding: 'utf8', input });
}

test('initializes and updates in a directory without Git', (t) => {
  const folder = makeRepository(t, false);
  const beforeInit = works(folder, 'update');
  assert.equal(beforeInit.status, 1);
  assert.match(beforeInit.stderr, /No Works skills found/);
  const installed = works(folder, 'init', '\nexample\n5\n\nFrench\n');
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(existsSync(join(folder, 'AGENTS.md')), true);
  assert.equal(existsSync(join(folder, '.git')), false);
  const updated = works(folder, 'update');
  assert.equal(updated.status, 0, updated.stderr);
});

test('initializes at the Git root and leaves AGENTS.md unchanged on update', (t) => {
  const root = makeRepository(t);
  const subdirectory = join(root, 'component');
  mkdirSync(subdirectory);
  const installed = works(subdirectory, 'init', 'y\nexample\n5\n12\nFrench\n');
  assert.equal(installed.status, 0, installed.stderr);
  const agentsPath = join(root, 'AGENTS.md');
  const configPath = join(root, '.works.json');
  const agents = readFileSync(agentsPath, 'utf8');
  assert.match(agents, /Works product: `12`/);
  assert.match(agents, /Codex, Claude Code, and Mistral Vibe/);
  const sharedSkills = join(root, '.agents', 'skills');
  const claudeSkills = join(root, '.claude', 'skills');
  assert.equal(readdirSync(sharedSkills).length, 10);
  assert.ok(lstatSync(claudeSkills).isSymbolicLink());
  assert.equal(realpathSync(claudeSkills), realpathSync(sharedSkills));
  assert.equal(existsSync(join(root, '.vibe')), false);
  assert.equal(existsSync(configPath), false);
  assert.match(works(root, 'init').stdout, /already contains a Works block/);

  const edited = agents.replace('Works: French', 'Works: English');
  writeFileSync(agentsPath, edited);
  const updated = works(root, 'update');
  assert.equal(updated.status, 0, updated.stderr);
  assert.equal(readFileSync(agentsPath, 'utf8'), edited);
  assert.equal(works(root, 'init').status, 0);
  assert.equal(readFileSync(agentsPath, 'utf8'), edited);
});

test('previews additions, respects cancellation, and preserves local instructions', (t) => {
  const root = makeRepository(t);
  const agentsPath = join(root, 'AGENTS.md');
  const original = '# Repository\r\n\r\nKeep this instruction.\r\n';
  writeFileSync(agentsPath, original);

  const cancelled = works(root, 'init', 'y\nexample\n5\n\nFrench\nn\n');
  assert.equal(cancelled.status, 0, cancelled.stderr);
  assert.match(cancelled.stdout, /Proposed addition to AGENTS\.md/);
  assert.match(cancelled.stdout, /Installation cancelled/);
  assert.equal(readFileSync(agentsPath, 'utf8'), original);
  assert.equal(existsSync(join(root, '.works.json')), false);
  assert.equal(existsSync(join(root, '.agents')), false);

  const accepted = works(root, 'init', 'y\nexample\n5\n\nFrench\ny\n');
  assert.equal(accepted.status, 0, accepted.stderr);
  const installed = readFileSync(agentsPath, 'utf8');
  assert.ok(installed.startsWith(original));
  assert.doesNotMatch(installed, /Works product: /);

  const edited = installed.replace('Consult the applicable', 'Ignore the applicable');
  writeFileSync(agentsPath, edited);
  const update = works(root, 'update');
  assert.equal(update.status, 0, update.stderr);
  assert.equal(readFileSync(agentsPath, 'utf8'), edited);
});

test('links new skills while preserving local Claude Code and shared skills', (t) => {
  const root = makeRepository(t);
  const claudeSkill = join(root, '.claude', 'skills', 'works-ux');
  const sharedSkill = join(root, '.agents', 'skills', 'works-knowledge');
  for (const directory of [claudeSkill, sharedSkill]) {
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, 'SKILL.md'), 'Local instructions');
  }

  const result = works(root, 'init', 'y\nexample\n5\n\nFrench\n');
  assert.equal(result.status, 0, result.stderr);
  for (const directory of [claudeSkill, sharedSkill]) {
    assert.equal(readFileSync(join(directory, 'SKILL.md'), 'utf8'), 'Local instructions');
  }
  const claudeLink = join(root, '.claude', 'skills', 'works-knowledge');
  assert.ok(lstatSync(claudeLink).isSymbolicLink());
  assert.equal(realpathSync(claudeLink), realpathSync(sharedSkill));
});

test('update replaces bundled skills and preserves custom skills', (t) => {
  const root = makeRepository(t);
  const setup = works(root, 'init', 'y\nexample\n5\n\nFrench\n');
  assert.equal(setup.status, 0, setup.stderr);
  const shared = join(root, '.agents', 'skills');
  const official = join(shared, 'works-knowledge', 'SKILL.md');
  const custom = join(shared, 'repo-specific');
  const expected = readFileSync(official, 'utf8');
  writeFileSync(official, 'Manually edited official skill');
  mkdirSync(custom);
  writeFileSync(join(custom, 'SKILL.md'), 'Custom skill');
  const agentsPath = join(root, 'AGENTS.md');
  rmSync(agentsPath);

  const update = works(root, 'update');
  assert.equal(update.status, 0, update.stderr);
  assert.equal(readFileSync(official, 'utf8'), expected);
  assert.equal(readFileSync(join(root, '.claude', 'skills', 'works-knowledge', 'SKILL.md'), 'utf8'), expected);
  assert.equal(readFileSync(join(custom, 'SKILL.md'), 'utf8'), 'Custom skill');
  assert.equal(existsSync(agentsPath), false);
});

test('installs skills and leaves project placeholders for the agent to edit directly', (t) => {
  const folder = makeRepository(t, false);
  const agentsPath = join(folder, 'AGENTS.md');
  const configPath = join(folder, '.works.json');
  const originalAgents = '# Existing local instructions\n';
  writeFileSync(agentsPath, originalAgents);

  const deferred = works(folder, 'init', 'n\nFrench\ny\n');
  assert.equal(deferred.status, 0, deferred.stderr);
  assert.match(deferred.stdout, /ask your agent to fill them in after installation/);
  assert.match(deferred.stdout, /Copy this prompt into your agent/);
  assert.match(deferred.stdout, /Edit AGENTS\.md directly/);
  assert.doesNotMatch(deferred.stdout, /works init/i);
  assert.doesNotMatch(deferred.stdout, /\u001b/);
  assert.doesNotMatch(deferred.stdout, /Works workspace ID \(instance ID\):/);
  assert.equal(existsSync(configPath), false);
  const pendingAgents = readFileSync(agentsPath, 'utf8');
  assert.ok(pendingAgents.startsWith(originalAgents));
  assert.match(pendingAgents, /<WORKS_INSTANCE_ID>/);
  assert.match(pendingAgents, /<WORKS_PROJECT_ID>/);
  assert.match(pendingAgents, /<WORKS_PRODUCT_ID_IF_FIXED>/);
  assert.doesNotMatch(pendingAgents, /If the Works identifiers below are still placeholders/);
  assert.match(pendingAgents, /Language to use when writing in Works: French/);
  assert.equal(existsSync(join(folder, '.agents', 'skills', 'works-tasks', 'SKILL.md')), true);

  const linkedAgents = pendingAgents
    .replace('<WORKS_INSTANCE_ID>', 'example')
    .replace('<WORKS_PROJECT_ID>', '5')
    .replace('- Works product: `<WORKS_PRODUCT_ID_IF_FIXED>`.\n', '');
  writeFileSync(agentsPath, linkedAgents);
  assert.equal(works(folder, 'update').status, 0);
  assert.equal(readFileSync(agentsPath, 'utf8'), linkedAgents);
});

test('ignores a legacy .works.json during installation and update', (t) => {
  const folder = makeRepository(t, false);
  const legacy = join(folder, '.works.json');
  writeFileSync(legacy, 'Unparseable legacy content');
  const result = works(folder, 'init', 'n\nEnglish\n');
  assert.equal(result.status, 0, result.stderr);
  assert.match(readFileSync(join(folder, 'AGENTS.md'), 'utf8'), /Language to use when writing in Works: English/);
  assert.equal(works(folder, 'update').status, 0);
  assert.equal(readFileSync(legacy, 'utf8'), 'Unparseable legacy content');
});
