import { readFileSync } from 'node:fs';

const startMarker = '<!-- works:begin -->';
const endMarker = '<!-- works:end -->';
const template = readFileSync(new URL('../assets/agents.md', import.meta.url), 'utf8').trimEnd();
const tracking = readFileSync(new URL('../assets/execution-tracking.md', import.meta.url), 'utf8').trimEnd().split(/\r?\n/);

export interface WorksBinding {
  instancePublicId: string;
  projectId: string;
  productId?: string;
}

type WorksInstructions = (WorksBinding | { instancePublicId?: never; projectId?: never; productId?: never })
  & { language?: string };

export type AgentsFileChange =
  | { status: 'changed' | 'unchanged'; content: string }
  | { status: 'missing' }
  | { status: 'conflict'; content: string; reason: string };

export function prepareAgentsFile(content: string, settings: WorksInstructions, mode: 'init' | 'update' = 'init'): AgentsFileChange {
  const newline = content.includes('\r\n') ? '\r\n' : '\n';
  const starts = [...content.matchAll(/^\uFEFF?<!-- works:begin -->\r?$/gm)];
  const ends = [...content.matchAll(/^<!-- works:end -->\r?$/gm)];

  if (starts.length === 0 && ends.length === 0) {
    if (mode === 'update' || settings.language === undefined) {
      return { status: 'missing' };
    }
    const block = renderBlock(settings, settings.language, newline);
    const separator = content === '' ? '' : content.endsWith(newline) ? newline : newline.repeat(2);
    return { status: 'changed', content: `${content}${separator}${block}${newline}` };
  }

  if (starts.length !== 1 || ends.length !== 1 || starts[0].index >= ends[0].index) {
    return { status: 'conflict', content, reason: 'Expected one complete Works block.' };
  }

  if (mode === 'update') {
    const end = ends[0].index;
    const block = content.slice(starts[0].index, end);
    if (!block.includes('start_agent_execution')) {
      return { status: 'changed', content: content.slice(0, end) + tracking.join(newline) + newline + content.slice(end) };
    }
  }
  return { status: 'unchanged', content };
}

function renderBlock(settings: WorksInstructions, language: string, newline: string): string {
  const { productId } = settings;
  const hasBinding = settings.instancePublicId !== undefined;
  const values: Record<string, string> = {
    instancePublicId: hasBinding ? inlineValue(settings.instancePublicId, 'Works instance') : '<WORKS_INSTANCE_ID>',
    projectId: hasBinding ? inlineValue(settings.projectId, 'Works project') : '<WORKS_PROJECT_ID>',
    productId: productId === undefined ? '<WORKS_PRODUCT_ID_IF_FIXED>' : inlineValue(productId, 'Works product'),
    withoutProduct: '',
    language: inlineValue(language, 'Language'),
  };
  const omittedPlaceholder = productId === undefined ? '{{productId}}' : '{{withoutProduct}}';
  const instructions = template.split(/\r?\n/)
    .filter((line) => !hasBinding || !line.includes(omittedPlaceholder))
    .map((line) => line.replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => values[key] ?? placeholder));

  return [startMarker, ...instructions, ...tracking, endMarker].join(newline);
}

function inlineValue(value: string, label: string): string {
  const trimmed = value.trim();
  if (trimmed === '' || /[\r\n`<>]/.test(trimmed)) {
    throw new Error(`${label} must be a non-empty single-line value.`);
  }
  return trimmed;
}
