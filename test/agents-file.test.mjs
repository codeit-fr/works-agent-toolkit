import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareAgentsFile } from '../dist/agents-file.js';

const settings = { instancePublicId: 'example', projectId: '5', language: 'French' };

test('creates an English Works block and is idempotent', () => {
  const first = prepareAgentsFile('', settings);
  assert.equal(first.status, 'changed');
  assert.match(first.content, /Language to use when writing in Works: French/);
  assert.deepEqual(prepareAgentsFile(first.content, settings), {
    status: 'unchanged', content: first.content,
  });
});

test('appends a preview to existing instructions with a fixed product', () => {
  const existing = '# Project\r\n\r\nKeep this repository guidance.\r\n';
  const result = prepareAgentsFile(existing, { ...settings, productId: '12' });
  assert.equal(result.status, 'changed');
  assert.ok(result.content.startsWith(existing + '\r\n'));
  assert.match(result.content, /Works product: `12`\./);
  assert.doesNotMatch(result.content.replaceAll('\r\n', ''), /\n/);
});

test('preserves local instructions and edits within an existing Works block', () => {
  const existing = '# Monorepo\n\nDetermine the product from the affected components.\n';
  const installed = prepareAgentsFile(existing, settings);
  const edited = installed.content.replace('Works: French', 'Works: English') + '\n## Local rules\n';
  const rerun = prepareAgentsFile(edited, { ...settings, projectId: '6' });
  assert.deepEqual(rerun, { status: 'unchanged', content: edited });
});

test('returns the original file when Works markers are malformed', () => {
  const { content } = prepareAgentsFile('', settings);
  for (const edited of [
    content.replace('<!-- works:end -->', ''),
    content + content,
  ]) {
    const result = prepareAgentsFile(edited, settings);
    assert.equal(result.status, 'conflict');
    assert.equal(result.content, edited);
  }
});
