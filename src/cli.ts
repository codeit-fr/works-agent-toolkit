#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cwd, stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';
import { prepareAgentsFile, type WorksBinding } from './agents-file.js';
import { configureWorksMcp, worksSetupPrompt } from './mcp.js';
import { installSkills } from './skills.js';

async function main(args: string[]): Promise<void> {
  const [command] = args;
  if (args.length === 0 || (args.length === 1 && ['--help', '-h', 'help'].includes(command))) {
    stdout.write('Usage: works <init|update>\n');
    return;
  }
  if (args.length !== 1 || (command !== 'init' && command !== 'update')) {
    throw new Error('Usage: works <init|update>');
  }

  const root = installationRoot();
  const agentsPath = join(root, 'AGENTS.md');
  if (command === 'update') {
    installSkills(root, 'update');
    const original = readOptional(agentsPath);
    if (original !== undefined) {
      const change = prepareAgentsFile(original, {}, 'update');
      if (change.status === 'changed') applyChange(change, agentsPath, original);
      if (change.status === 'conflict') console.warn(`Skipped AGENTS.md: ${change.reason}`);
    }
    return;
  }

  const originalAgents = readOptional(agentsPath);
  const content = originalAgents ?? '';
  const existingChange = prepareAgentsFile(content, {});
  if (existingChange.status !== 'missing') {
    applyChange(existingChange, agentsPath, originalAgents);
    installSkills(root);
    configureWorksMcp(root);
    return;
  }

  const prompt = createInterface({ input: stdin, output: stdout });
  const answers = prompt[Symbol.asyncIterator]();
  async function ask(question: string): Promise<string> {
    stdout.write(question);
    const answer = await answers.next();
    if (answer.done) throw new Error('Input ended before installation was confirmed.');
    return answer.value.trim();
  }

  try {
    stdout.write(`\n${heading('Works project setup')}\n\n`);
    stdout.write([
      'Works skills let your agent use the Works MCP server to find project knowledge, requirements, and tasks.',
      '',
      'To link this folder to Works, enter the workspace and project IDs. The product ID is optional.',
      'Enter them now, or ask your agent to fill them in after installation.',
      '',
    ].join('\n'));
    let binding: WorksBinding | undefined;
    const choice = await ask('Link a Works project now? [Y/n] ');
    if (!/^(n|no)$/i.test(choice)) {
      if (choice && !/^(y|yes)$/i.test(choice)) throw new Error('Choose yes or no.');
      const instancePublicId = await ask('Works workspace ID (instance ID): ');
      const projectId = await ask('Works project ID: ');
      const productId = await ask('Fixed Works product ID (leave blank if it varies): ');
      binding = { instancePublicId, projectId, productId: productId || undefined };
    }
    const language = await ask('Language to use when writing in Works: ');
    const change = prepareAgentsFile(content, binding ? { ...binding, language } : { language });
    if (change.status === 'conflict') throw new Error(change.reason);
    if (change.status === 'missing') throw new Error('Unable to prepare the Works block.');

    if (originalAgents !== undefined && change.status === 'changed') {
      const preview = change.content.slice(content.length);
      stdout.write(`\nProposed addition to AGENTS.md\n${preview}\n`);
      stdout.write('This also installs the Works skills and declares the Works MCP server for Codex, Claude Code, and Mistral Vibe.\n');
      if (!/^(y|yes)$/i.test(await ask('Apply this change? [y/N] '))) {
        stdout.write('Installation cancelled.\n');
        return;
      }
    }

    applyChange(change, agentsPath, originalAgents);
    installSkills(root);
    configureWorksMcp(root);
    if (!binding) {
      stdout.write(`\n${heading('Finish linking your Works project')}\n\nCopy this prompt into your agent:\n\n${worksSetupPrompt()}\n\n`);
    }
  } finally {
    prompt.close();
  }
}

function heading(value: string): string {
  const supportsColor = stdout.isTTY && process.env.NO_COLOR === undefined && process.env.TERM !== 'dumb';
  return supportsColor ? `\u001b[1;36m${value}\u001b[0m` : value;
}

function installationRoot(): string {
  const git = spawnSync('git', ['rev-parse', '--show-toplevel'], {
    encoding: 'utf8',
    env: { ...process.env, LC_ALL: 'C' },
  });
  if (git.status === 0) return git.stdout.trimEnd();
  if ((git.error as NodeJS.ErrnoException | undefined)?.code === 'ENOENT'
    || git.stderr?.includes('not a git repository')) {
    return cwd();
  }
  if (git.error) throw git.error;
  throw new Error(git.stderr.trim() || 'Unable to find the Git worktree root.');
}

function applyChange(change: ReturnType<typeof prepareAgentsFile>, path: string, original?: string): void {
  if (change.status === 'missing') throw new Error('Works block is missing from AGENTS.md. Run works init to add it.');
  if (change.status === 'conflict') throw new Error(change.reason);
  if (change.status === 'unchanged') {
    stdout.write('AGENTS.md already contains a Works block.\n');
    return;
  }
  checkSnapshot(path, original);
  writeFileSync(path, change.content, { encoding: 'utf8', flag: original === undefined ? 'wx' : 'w' });
  stdout.write('Works block written to AGENTS.md.\n');
}

function checkSnapshot(path: string, original?: string): void {
  if (readOptional(path) !== original) throw new Error(`File changed during installation: ${path}. Run the command again.`);
}

function readOptional(path: string): string | undefined {
  try {
    return readFileSync(path, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
