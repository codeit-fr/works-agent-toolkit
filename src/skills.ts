import { constants, copyFileSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, symlinkSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const bundledSkills = fileURLToPath(new URL('../assets/skills/', import.meta.url));

export function installSkills(root: string, mode: 'init' | 'update' = 'init'): void {
  const shared = join(root, '.agents', 'skills');
  const claude = join(root, '.claude', 'skills');
  const names = readdirSync(bundledSkills, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const overwrite = mode === 'update';
  if (overwrite && !names.some((name) => lstatSync(join(shared, name, 'SKILL.md'), { throwIfNoEntry: false })?.isFile())) {
    throw new Error('No Works skills found. Run works init before updating.');
  }
  const installed: string[] = [];

  for (const name of names) {
    const source = join(bundledSkills, name, 'SKILL.md');
    const directory = join(shared, name);
    const destination = join(directory, 'SKILL.md');
    const existing = lstatSync(directory, { throwIfNoEntry: false });
    if (existing && !existing.isDirectory()) {
      console.warn(`Kept existing path: ${relative(root, directory)}`);
      continue;
    }
    mkdirSync(directory, { recursive: true });
    if (readdirSync(directory).length === 0) {
      copyFileSync(source, destination, constants.COPYFILE_EXCL);
    } else if (lstatSync(destination, { throwIfNoEntry: false })?.isFile()) {
      if (readMarkdown(source) !== readMarkdown(destination)) {
        if (overwrite) {
          copyFileSync(source, destination);
        } else {
          console.warn(`Kept local skill: ${relative(root, directory)}`);
        }
      }
    } else {
      console.warn(`Kept existing directory: ${relative(root, directory)}`);
      continue;
    }
    installed.push(name);
  }

  const claudePath = lstatSync(claude, { throwIfNoEntry: false });
  if (!claudePath) {
    linkDirectory(shared, claude);
  } else if (claudePath.isDirectory()) {
    for (const name of installed) {
      const link = join(claude, name);
      const source = join(shared, name);
      const existing = lstatSync(link, { throwIfNoEntry: false });
      if (!existing) {
        linkDirectory(source, link);
      } else if (!pointsTo(link, source)) {
        console.warn(`Kept local skill: ${relative(root, link)}`);
      }
    }
  } else if (!pointsTo(claude, shared)) {
    console.warn(`Kept existing path: ${relative(root, claude)}`);
  }

  console.log(`${overwrite ? 'Updated' : 'Prepared'} Works skills for Codex, Claude Code, and Mistral Vibe.`);
}

function linkDirectory(source: string, link: string): void {
  mkdirSync(dirname(link), { recursive: true });
  const target = relative(dirname(link), source).split(sep).join('/');
  try {
    symlinkSync(target, link, 'dir');
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (process.platform !== 'win32' || (code !== 'EPERM' && code !== 'EACCES')) throw error;
    symlinkSync(source, link, 'junction');
    console.log(`Created Windows junction for ${link}.`);
  }
}

function pointsTo(link: string, source: string): boolean {
  try {
    return realpathSync(link) === realpathSync(source);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw error;
  }
}

function readMarkdown(path: string): string {
  return readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
}
