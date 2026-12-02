import type { APIRoute } from 'astro';
import { allPages, SITE } from '../lib/markdown';

// https://llmstxt.org: an index of the docs for language models, each page as Markdown.
export const GET: APIRoute = async () => {
  const pages = await allPages();
  const docs = pages.filter((p) => !p.path.startsWith('api-reference/') && p.path !== 'api-reference' && !p.path.startsWith('examples/') && p.path !== 'examples');
  const examples = pages.filter((p) => p.path === 'examples' || p.path.startsWith('examples/'));
  const api = pages.filter((p) => p.path === 'api-reference' || p.path.startsWith('api-reference/'));
  const line = (p: (typeof pages)[number]) => `- [${p.title}](${SITE}/${p.path}.md)${p.description ? `: ${p.description}` : ''}`;
  const text = [
    '# Tensorbase',
    '',
    '> Tensorbase runs code for agents and AI apps: Python functions, NVIDIA GPUs, HTTP endpoints, realtime WebSockets, task queues, schedules, edge workers, sandboxes (Firecracker VMs), Linux desktops with a computer-use API, managed Postgres and Redis, S3 bucket mounts, and durable volumes. API: https://gateway.tensorbase.ai/v1. Python SDK: `pip install tensorbase-sdk`. JavaScript SDK: `npm install @tensorbase/sdk`. MCP: `tb mcp` or https://gateway.tensorbase.ai/mcp.',
    '',
    `Everything in one file: ${SITE}/llms-full.txt`,
    '',
    '## Docs',
    '',
    ...docs.map(line),
    '',
    '## Examples',
    '',
    ...examples.map(line),
    '',
    '## API reference',
    '',
    ...api.map(line),
    '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
