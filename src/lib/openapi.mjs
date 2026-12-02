// The API reference is built from api/openapi.yaml (the public contract, see
// scripts/pull-contract.mjs). Plain JS so astro.config.mjs can build the sidebar from it too.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import YAML from 'yaml';

export const API_BASE = 'https://gateway.tensorbase.ai';

let cached;
export function spec() {
  // Builds run from the project root (bundled code cannot resolve paths relative to itself).
  cached ??= YAML.parse(readFileSync(join(process.cwd(), 'api', 'openapi.yaml'), 'utf8'));
  return cached;
}

/** Display names and order of the API groups (OpenAPI tags). */
export const GROUPS = [
  { tag: 'account', label: 'Account', slug: 'account' },
  { tag: 'workspaces', label: 'Workspaces', slug: 'workspaces' },
  { tag: 'apps', label: 'Apps and deployments', slug: 'apps' },
  { tag: 'invocations', label: 'Invocations and tasks', slug: 'invocations' },
  { tag: 'edge', label: 'Edge workers', slug: 'edge' },
  { tag: 'sandboxes', label: 'Sandboxes', slug: 'sandboxes' },
  { tag: 'desktops', label: 'Desktops', slug: 'desktops' },
  { tag: 'storage', label: 'Volumes and secrets', slug: 'storage' },
  { tag: 'databases', label: 'Databases', slug: 'databases' },
  { tag: 'queues', label: 'Queues, dicts and signals', slug: 'queues' },
  { tag: 'images', label: 'Images', slug: 'images' },
  { tag: 'github', label: 'GitHub', slug: 'github' },
  { tag: 'deployments', label: 'Deployment shell', slug: 'deployments' },
  { tag: 'mcp', label: 'MCP', slug: 'mcp' },
  { tag: 'observability', label: 'Logs, usage and health', slug: 'observability' },
  { tag: 'webhooks', label: 'Webhooks', slug: 'webhooks' },
];

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

export const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();

/** Every operation, grouped and ordered as in the spec. */
export function operations() {
  const s = spec();
  const out = [];
  for (const [path, item] of Object.entries(s.paths)) {
    for (const method of METHODS) {
      const op = item[method];
      if (!op) continue;
      const tag = op.tags?.[0] ?? 'other';
      const group = GROUPS.find((g) => g.tag === tag) ?? { tag, label: tag, slug: kebab(tag) };
      const params = [...(item.parameters ?? []), ...(op.parameters ?? [])].map((p) => deref(p)).filter((p) => !HIDDEN.has(p.name));
      out.push({
        id: op.operationId,
        slug: `${group.slug}/${kebab(op.operationId)}`,
        group,
        method: method.toUpperCase(),
        path,
        summary: op.summary ?? op.operationId,
        description: op.description ?? '',
        public: Array.isArray(op.security) && op.security.length === 0,
        pathParams: params.filter((p) => p.in === 'path'),
        queryParams: params.filter((p) => p.in === 'query'),
        headerParams: params.filter((p) => p.in === 'header'),
        body: requestBody(op.requestBody),
        responses: Object.entries(op.responses ?? {}).map(([status, r]) => response(status, deref(r))),
      });
    }
  }
  const order = (g) => {
    const i = GROUPS.findIndex((x) => x.tag === g.tag);
    return i < 0 ? 99 : i;
  };
  return out.sort((a, b) => order(a.group) - order(b.group));
}

/** Fields intentionally hidden from the public API reference. */
const HIDDEN = new Set();

export function deref(node, seen = new Set()) {
  if (!node || typeof node !== 'object' || !node.$ref) return node;
  if (seen.has(node.$ref)) return {};
  seen.add(node.$ref);
  const parts = node.$ref.replace(/^#\//, '').split('/');
  let cur = spec();
  for (const p of parts) cur = cur?.[p];
  return deref(cur, seen);
}

/** Resolves $ref and merges allOf into one object schema. */
export function resolve(schema, depth = 0) {
  if (!schema || depth > 12) return {};
  const s = deref(schema);
  if (s.allOf) {
    const merged = { type: 'object', properties: {}, required: [] };
    for (const part of s.allOf) {
      const r = resolve(part, depth + 1);
      Object.assign(merged.properties, r.properties ?? {});
      merged.required.push(...(r.required ?? []));
      if (r.description && !merged.description) merged.description = r.description;
    }
    for (const [k, v] of Object.entries(s)) if (k !== 'allOf') merged[k] = v;
    return merged;
  }
  return s;
}

function requestBody(rb) {
  if (!rb) return null;
  rb = deref(rb);
  const [type, media] = Object.entries(rb.content ?? {})[0] ?? [];
  if (!type) return null;
  return { contentType: type, required: !!rb.required, schema: media.schema ? resolve(media.schema) : {}, description: rb.description ?? '' };
}

function response(status, r) {
  const [type, media] = Object.entries(r.content ?? {})[0] ?? [];
  return { status, description: r.description ?? '', contentType: type ?? null, schema: media?.schema ? resolve(media.schema) : null };
}

export function typeLabel(schema) {
  const s = resolve(schema);
  let t = Array.isArray(s.type) ? s.type.filter((x) => x !== 'null').join(' | ') + (s.type.includes('null') ? ' | null' : '') : s.type;
  if (!t && s.properties) t = 'object';
  if (t === 'array') {
    const inner = resolve(s.items ?? {});
    return `${inner.type === 'object' || inner.properties ? 'object' : typeLabel(inner) || 'any'}[]`;
  }
  if (s.format === 'binary') return 'file';
  if (s.format && t === 'string' && s.format !== 'binary') return `string (${s.format})`;
  return t ?? 'any';
}

/** A schema's fields as a tree, for the parameter tables. */
export function fields(schema, depth = 0) {
  const s = resolve(schema);
  const props = s.properties ?? (s.type === 'array' ? resolve(s.items ?? {}).properties : null);
  if (!props || depth > 4) return [];
  const required = new Set(s.required ?? (s.type === 'array' ? resolve(s.items ?? {}).required : []) ?? []);
  return Object.entries(props)
    .filter(([name]) => !HIDDEN.has(name))
    .map(([name, raw]) => {
      const f = resolve(raw);
      const items = f.type === 'array' ? resolve(f.items ?? {}) : null;
      const children = f.properties ? fields(f, depth + 1) : items?.properties ? fields(items, depth + 1) : [];
      return {
        name,
        type: typeLabel(f),
        required: required.has(name),
        readOnly: !!f.readOnly,
        description: f.description ?? '',
        default: f.default,
        enum: f.enum ?? items?.enum,
        example: f.example,
        children,
      };
    });
}

/** An example value for a schema: its example, default, first enum value, or a placeholder. */
export function example(schema, depth = 0, name = '') {
  const s = resolve(schema);
  if (depth > 5) return null;
  if (s.example !== undefined) return s.example;
  if (s.default !== undefined) return s.default;
  if (s.enum) return s.enum[0];
  const type = Array.isArray(s.type) ? s.type.find((t) => t !== 'null') : s.type ?? (s.properties ? 'object' : undefined);
  switch (type) {
    case 'object': {
      if (!s.properties) return s.additionalProperties ? { key: 'value' } : {};
      const o = {};
      for (const [k, v] of Object.entries(s.properties)) {
        if (HIDDEN.has(k) || resolve(v).writeOnly) continue;
        o[k] = example(v, depth + 1, k);
      }
      return o;
    }
    case 'array':
      return [example(s.items ?? {}, depth + 1, name)];
    case 'integer':
      return 0;
    case 'number':
      return 0.5;
    case 'boolean':
      return false;
    case 'string':
      if (s.format === 'date-time') return '2026-11-27T12:00:00Z';
      if (s.format === 'binary') return '<bytes>';
      if (name === 'id' || name.endsWith('_id')) return `${(name.replace(/_id$/, '') || 'res').slice(0, 3)}_abc123`;
      if (name === 'url') return 'https://example.tensorbase.run';
      if (name === 'name') return 'my-resource';
      if (name === 'path') return 'data/report.txt';
      return 'string';
    default:
      return null;
  }
}

/** A request body example (only fields a caller sends). */
export function requestExample(op) {
  if (!op.body) return null;
  if (op.body.contentType !== 'application/json') return null;
  const s = op.body.schema;
  if (!s.properties) return example(s);
  const required = new Set(s.required ?? []);
  const o = {};
  const entries = Object.entries(s.properties).filter(([k, v]) => !HIDDEN.has(k) && !resolve(v).readOnly);
  for (const [k, v] of entries) if (required.has(k) || resolve(v).example !== undefined) o[k] = example(v, 1, k);
  for (const [k, v] of entries) {
    if (Object.keys(o).length >= 3) break;
    if (!(k in o) && resolve(v).default !== undefined) o[k] = example(v, 1, k);
  }
  return o;
}

const ID_PREFIX = { app: 'app', deployment: 'dep', sandbox: 'sbx', desktop: 'dsk', volume: 'vol', task: 'tsk', image: 'img', key: 'key', user: 'usr' };
const sample = (p) => {
  const r = resolve(p.schema ?? {});
  if (p.name === 'workspace') return 'acme';
  if (ID_PREFIX[p.name]) return `${ID_PREFIX[p.name]}_abc123`;
  if (p.name === 'path' && p.in === 'query') return 'data/report.txt';
  if (p.name === 'name') return 'OPENAI_API_KEY';
  if (p.example !== undefined) return p.example;
  if (r.example !== undefined) return r.example;
  if (r.default !== undefined) return r.default;
  return `<${p.name}>`;
};

/** The request URL with sample path parameters and required query parameters. */
export function sampleUrl(op) {
  let path = op.path.replace(/\{(\w+)\}/g, (_, n) => {
    const p = op.pathParams.find((x) => x.name === n);
    return p ? String(sample(p)) : `<${n}>`;
  });
  const q = op.queryParams.filter((p) => p.required).map((p) => `${p.name}=${encodeURIComponent(String(sample(p)))}`);
  return API_BASE + path + (q.length ? `?${q.join('&')}` : '');
}

/** Request snippets in cURL, Python and JavaScript. */
export function snippets(op) {
  const url = sampleUrl(op);
  const body = requestExample(op);
  const json = body !== null ? JSON.stringify(body, null, 2) : null;
  const binary = op.body && op.body.contentType !== 'application/json';
  const auth = !op.public;

  const curl = [`curl --request ${op.method} \\`, `  --url '${url}'`];
  if (auth) curl[curl.length - 1] += ' \\', curl.push(`  --header "Authorization: Bearer $TB_API_KEY"`);
  if (json) curl[curl.length - 1] += ' \\', curl.push(`  --header 'Content-Type: application/json' \\`, `  --data '${JSON.stringify(body)}'`);
  if (binary) curl[curl.length - 1] += ' \\', curl.push(`  --header 'Content-Type: ${op.body.contentType}' \\`, `  --data-binary @file`);

  const py = ['import os, requests', '', `res = requests.${op.method.toLowerCase()}(`, `    "${url}",`];
  if (auth) py.push(`    headers={"Authorization": f"Bearer {os.environ['TB_API_KEY']}"},`);
  if (json) py.push(`    json=${json.replace(/\n/g, '\n    ').replace(/: true/g, ': True').replace(/: false/g, ': False').replace(/: null/g, ': None')},`);
  if (binary) py.push(`    data=open("file", "rb"),`);
  py.push(')', 'print(res.status_code, res.text)');

  const js = [`const res = await fetch("${url}", {`, `  method: "${op.method}",`];
  const headers = [];
  if (auth) headers.push('Authorization: `Bearer ${process.env.TB_API_KEY}`');
  if (json) headers.push('"Content-Type": "application/json"');
  if (headers.length) js.push(`  headers: { ${headers.join(', ')} },`);
  if (json) js.push(`  body: JSON.stringify(${json.replace(/\n/g, '\n  ')}),`);
  if (binary) js.push('  body: file,');
  js.push('});', 'console.log(res.status, await res.text());');

  return [
    { lang: 'cURL', code: curl.join('\n'), syntax: 'bash' },
    { lang: 'Python', code: py.join('\n'), syntax: 'python' },
    { lang: 'JavaScript', code: js.join('\n'), syntax: 'js' },
  ];
}

/** The example for one response, as text. */
export function responseExample(r) {
  if (!r.schema) return r.status === '204' ? '' : null;
  if (r.contentType && r.contentType !== 'application/json') return r.contentType === 'text/event-stream' ? 'data: {…}\n\n' : `<${r.contentType}>`;
  return JSON.stringify(example(r.schema), null, 2);
}

/** Minimal Markdown for descriptions: `code`, **bold**, [links](url). Input is escaped first. */
export function inline(text = '') {
  const esc = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
}

/** The operation as Markdown, for /…/page.md and llms-full.txt. */
export function operationMarkdown(op) {
  const lines = [`# ${op.summary}`, '', `\`${op.method} ${op.path}\``, ''];
  if (op.description) lines.push(op.description.trim(), '');
  lines.push(op.public ? 'No authentication required.' : 'Authentication: `Authorization: Bearer tbk_…` (workspace API key) or a TensorId token.', '');
  const table = (title, rows) => {
    if (!rows.length) return;
    lines.push(`## ${title}`, '', '| Name | Type | Required | Description |', '| --- | --- | --- | --- |');
    for (const r of rows) lines.push(`| \`${r.name}\` | ${r.type} | ${r.required ? 'yes' : 'no'} | ${(r.description ?? '').replace(/\n/g, ' ')} |`);
    lines.push('');
  };
  const param = (p) => ({ name: p.name, type: typeLabel(p.schema ?? {}), required: !!p.required, description: p.description ?? '' });
  table('Path parameters', op.pathParams.map(param));
  table('Query parameters', op.queryParams.map(param));
  if (op.body) table(`Body (${op.body.contentType})`, fields(op.body.schema));
  const ok = op.responses.find((r) => r.status.startsWith('2'));
  if (ok?.schema) table(`Response ${ok.status}`, fields(ok.schema));
  lines.push('## Example', '', '```bash', snippets(op)[0].code, '```', '');
  return lines.join('\n');
}
