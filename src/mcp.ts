import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parse, stringify } from 'smol-toml';

const worksMcp = JSON.parse(readFileSync(new URL('../assets/works-mcp.json', import.meta.url), 'utf8')) as {
  url: string;
  clientId: string;
  callbackPort: number;
  scopes: string[];
  authorizationMetadataUrl: string;
};

const projectConfigs = [
  { path: '.codex/config.toml', add: addCodexServer },
  { path: '.mcp.json', add: addClaudeServer },
  { path: '.vibe/config.toml', add: addVibeServer },
];

export function configureWorksMcp(root: string): void {
  for (const { path, add } of projectConfigs) {
    const file = join(root, path);
    try {
      let existing: string | undefined;
      try {
        existing = readFileSync(file, 'utf8');
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      }

      const updated = add(existing ?? '');
      if (updated === undefined) {
        console.log(`Kept the existing Works MCP entry in ${path}.`);
        continue;
      }

      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, updated, { encoding: 'utf8', flag: existing === undefined ? 'wx' : 'w' });
      console.log(`Added Works MCP to ${path}.`);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      console.warn(`Could not configure Works MCP in ${path}${code ? ` (${code})` : '. Check the file format'}.`);
    }
  }

  console.log('\nSign in to Works using your agent:\n- Codex: codex mcp login works\n- Claude Code: /mcp, then select Works\n- Mistral Vibe: /mcp login works');
}

export function worksSetupPrompt(): string {
  const prompt = readFileSync(new URL('../assets/setup-later-prompt.txt', import.meta.url), 'utf8');
  return prompt.trimEnd()
    .replace('{{mcpUrl}}', worksMcp.url)
    .replace('{{clientId}}', worksMcp.clientId)
    .replace('{{callbackPort}}', String(worksMcp.callbackPort))
    .replace('{{scopes}}', worksMcp.scopes.join(' '))
    .replace('{{authorizationMetadataUrl}}', worksMcp.authorizationMetadataUrl);
}

function addCodexServer(source: string): string | undefined {
  const config = parse(source);
  const servers = asTable(config.mcp_servers);
  if (Object.hasOwn(servers, 'works')) return undefined;
  const works = {
    url: worksMcp.url,
    scopes: worksMcp.scopes,
    oauth: {
      client_id: worksMcp.clientId,
      callback_url: `http://127.0.0.1:${worksMcp.callbackPort}/callback`,
      callback_port: worksMcp.callbackPort,
    },
  };
  return appendToml(source, { mcp_servers: { works } }, { ...config, mcp_servers: { ...servers, works } });
}

function addClaudeServer(source: string): string | undefined {
  const config = source === '' ? {} : asTable(JSON.parse(source));
  const servers = asTable(config.mcpServers);
  if (Object.hasOwn(servers, 'works')) return undefined;
  const works = {
    type: 'http',
    url: worksMcp.url,
    oauth: {
      clientId: worksMcp.clientId,
      callbackPort: worksMcp.callbackPort,
      authServerMetadataUrl: worksMcp.authorizationMetadataUrl,
      scopes: worksMcp.scopes.join(' '),
    },
  };
  return `${JSON.stringify({ ...config, mcpServers: { ...servers, works } }, null, 2)}\n`;
}

function addVibeServer(source: string): string | undefined {
  const config = parse(source);
  const servers = config.mcp_servers ?? [];
  if (!Array.isArray(servers)) throw new Error('Expected an MCP server list.');
  if (servers.some((server) => asTable(server).name === 'works')) return undefined;
  const works = {
    name: 'works',
    transport: 'streamable-http',
    url: worksMcp.url,
    auth: {
      type: 'oauth',
      scopes: worksMcp.scopes,
      client_id: worksMcp.clientId,
      redirect_port: worksMcp.callbackPort,
    },
  };
  return appendToml(source, { mcp_servers: [works] }, { ...config, mcp_servers: [...servers, works] });
}

function appendToml(source: string, addition: object, merged: object): string {
  const separator = source === '' ? '' : source.endsWith('\n') ? '\n' : '\n\n';
  const candidate = source + separator + stringify(addition);
  try {
    parse(candidate);
    return candidate;
  } catch {
    // An existing inline table or array needs to be serialized as one document.
    return stringify(merged);
  }
}

function asTable(value: unknown): Record<string, unknown> {
  if (value === undefined) return {};
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Expected a configuration table.');
  }
  return value as Record<string, unknown>;
}
