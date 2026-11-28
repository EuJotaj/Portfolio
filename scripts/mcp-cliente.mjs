#!/usr/bin/env node
/**
 * Cliente mínimo para falar com o awwwards-mcp por stdio.
 *
 * Uso:
 *   node scripts/mcp-cliente.mjs lista
 *   node scripts/mcp-cliente.mjs chamar <ferramenta> '<json>'
 *
 * O pacote é resolvido a partir de AWWWARDS_MCP_PATH ou de node_modules.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function resolveCli() {
  if (process.env.AWWWARDS_MCP_PATH && existsSync(process.env.AWWWARDS_MCP_PATH)) {
    return process.env.AWWWARDS_MCP_PATH;
  }
  const caminhos = [
    join(process.cwd(), 'node_modules/awwwards-mcp/dist/cli.js'),
    join(process.env.TMPDIR ?? '/tmp', 'awmcp/node_modules/awwwards-mcp/dist/cli.js'),
  ];
  for (const c of caminhos) if (existsSync(c)) return c;
  try {
    return require.resolve('awwwards-mcp/dist/cli.js');
  } catch {
    return null;
  }
}

const cli = resolveCli();
if (!cli) {
  console.error('awwwards-mcp não encontrado. Instale com: npm i -D awwwards-mcp');
  process.exit(1);
}

const [acao = 'lista', ferramenta, argsJson = '{}'] = process.argv.slice(2);

const filho = spawn(process.execPath, [cli], {
  stdio: ['pipe', 'pipe', 'pipe'],
  env: { ...process.env },
});

let buffer = '';
let idSeq = 0;
const pendentes = new Map();

filho.stdout.setEncoding('utf8');
filho.stdout.on('data', chunk => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) >= 0) {
    const linha = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!linha) continue;
    let msg;
    try {
      msg = JSON.parse(linha);
    } catch {
      continue;
    }
    if (msg.id !== undefined && pendentes.has(msg.id)) {
      pendentes.get(msg.id)(msg);
      pendentes.delete(msg.id);
    }
  }
});

filho.stderr.setEncoding('utf8');
filho.stderr.on('data', d => {
  const texto = String(d).trim();
  if (texto) console.error('[mcp] ' + texto.split('\n').slice(0, 4).join('\n[mcp] '));
});

function enviar(obj) {
  filho.stdin.write(JSON.stringify(obj) + '\n');
}

function requisitar(method, params, timeoutMs = 180_000) {
  const id = ++idSeq;
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => {
      pendentes.delete(id);
      reject(new Error(`timeout em ${method}`));
    }, timeoutMs);
    pendentes.set(id, msg => {
      clearTimeout(t);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    });
    enviar({ jsonrpc: '2.0', id, method, params });
  });
}

try {
  await requisitar('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'portfolio-cliente', version: '1.0.0' },
  });
  enviar({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} });

  if (acao === 'lista') {
    const r = await requisitar('tools/list', {});
    for (const t of r.tools ?? []) {
      const props = Object.keys(t.inputSchema?.properties ?? {}).join(', ');
      console.log(`- ${t.name}(${props})`);
      if (t.description) console.log('    ' + t.description.split('\n')[0].slice(0, 160));
    }
  } else if (acao === 'chamar') {
    if (!ferramenta) throw new Error('informe a ferramenta');
    const args = JSON.parse(argsJson);
    const r = await requisitar('tools/call', { name: ferramenta, arguments: args }, 300_000);
    const partes = (r.content ?? [])
      .map(c => (c.type === 'text' ? c.text : c.type === 'image' ? `[imagem ${c.mimeType}]` : JSON.stringify(c)))
      .join('\n');
    console.log(partes);
    if (r.structuredContent) console.log('\n[structured]\n' + JSON.stringify(r.structuredContent, null, 2));
  }
} catch (err) {
  console.error('erro: ' + (err instanceof Error ? err.message : String(err)));
  process.exitCode = 1;
} finally {
  filho.stdin.end();
  setTimeout(() => filho.kill(), 500);
}
