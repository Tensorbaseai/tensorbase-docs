// Site navigation: the tabs in the header, and the sidebar groups each tab shows.
// Group labels must stay unique across tabs so src/lib/tabs.ts can map each page back to its tab.
import { GROUPS, operations } from './lib/openapi.mjs';

const METHOD_VARIANT = { GET: 'success', POST: 'note', PUT: 'caution', PATCH: 'caution', DELETE: 'danger' };

function apiGroups() {
  const ops = operations();
  return GROUPS.map((g) => ({
    label: g.label,
    collapsed: false,
    items: ops
      .filter((o) => o.group.tag === g.tag)
      .map((o) => ({
        label: o.summary,
        link: `/api-reference/${o.slug}/`,
        badge: { text: o.method === 'DELETE' ? 'DEL' : o.method, variant: METHOD_VARIANT[o.method] ?? 'default', class: `method method-${o.method.toLowerCase()}` },
        attrs: { class: 'api-link' },
      })),
  })).filter((g) => g.items.length);
}

export const tabs = [
  {
    label: 'Documentation',
    link: '/',
    sidebar: [
      {
        label: 'Get started',
        items: ['index', 'start/quickstart', 'start/sandbox-quickstart', 'start/concepts', 'start/authentication', 'start/ai-tools'],
      },
      {
        label: 'Compute',
        items: ['compute/functions', 'compute/endpoints', 'compute/realtime', 'compute/task-queues', 'compute/schedules', 'compute/edge-workers'],
      },
      {
        label: 'GPUs and environments',
        items: ['compute/gpus', 'compute/images', 'compute/secrets', 'compute/scaling', 'compute/schemas', 'compute/queues-and-signals'],
      },
      {
        label: 'Deploy and CI/CD',
        items: ['compute/deployments', 'compute/github-deployments', 'compute/github-actions'],
      },
      {
        label: 'Agents',
        items: ['agents/sandboxes', 'agents/sandbox-commands-files', 'agents/snapshots', 'agents/desktops', 'agents/computer-use'],
      },
      { label: 'Networking', items: ['networking/egress', 'networking/ports'] },
      { label: 'Storage and databases', items: ['storage/volumes', 'storage/buckets', 'storage/databases'] },
      {
        label: 'Operate',
        items: ['operate/logs-and-metrics', 'operate/webhooks', 'operate/pricing-and-usage', 'operate/limits', 'operate/security', 'operate/troubleshooting', 'operate/status'],
      },
    ],
  },
  {
    label: 'Examples',
    link: '/examples/',
    sidebar: [
      { label: 'Overview', items: ['examples'] },
      { label: 'GPUs and AI', items: ['examples/gpu-inference', 'examples/llm-chat', 'examples/ollama', 'examples/vllm-endpoint', 'examples/bucket-inference'] },
      { label: 'Agents and sandboxes', items: ['examples/agent-sandbox', 'examples/locked-down-agent', 'examples/computer-use-agent'] },
      { label: 'APIs and backends', items: ['examples/postgres-api', 'examples/fastapi-app', 'examples/edge-worker'] },
      { label: 'Jobs and automation', items: ['examples/image-pipeline', 'examples/nightly-report'] },
    ],
  },
  {
    label: 'API reference',
    link: '/api-reference/',
    sidebar: [{ label: 'API reference', items: ['api-reference', 'api-reference/errors'] }, ...apiGroups()],
  },
  {
    label: 'SDKs and CLI',
    link: '/sdks/python/',
    sidebar: [{ label: 'SDKs and CLI', items: ['sdks/python', 'sdks/javascript', 'sdks/cli'] }],
  },
  { label: 'Changelog', link: '/changelog/', sidebar: [{ label: 'Changelog', items: ['changelog'] }] },
];

/** The flat sidebar Starlight is configured with; the Sidebar override shows one tab of it. */
export const sidebar = tabs.flatMap((t) => t.sidebar);
