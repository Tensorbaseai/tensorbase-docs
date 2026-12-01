// Site navigation: the tabs in the header, and the sidebar groups each tab shows.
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
      { label: 'Get started', items: ['index', 'start/quickstart', 'start/sandbox-quickstart', 'start/concepts', 'start/authentication'] },
      {
        label: 'Compute',
        items: ['compute/functions', 'compute/endpoints', 'compute/github-deployments', 'compute/github-actions', 'compute/deployments', 'compute/task-queues', 'compute/schedules', 'compute/realtime', 'compute/schemas', 'compute/queues-and-signals', 'compute/edge-workers', 'compute/images', 'compute/secrets', 'compute/scaling', 'compute/notebooks'],
      },
      { label: 'Agents', items: ['agents/sandboxes', 'agents/sandbox-commands-files', 'agents/desktops', 'agents/computer-use', 'agents/snapshots'] },
      { label: 'Networking', items: ['networking/egress', 'networking/ports'] },
      { label: 'Storage and databases', items: ['storage/volumes', 'storage/buckets', 'storage/databases'] },
      { label: 'Operate', items: ['operate/logs-and-metrics', 'operate/webhooks', 'operate/pricing-and-usage', 'operate/limits', 'operate/troubleshooting', 'operate/security', 'operate/status'] },
      {
        label: 'Examples',
        items: ['examples', 'examples/image-pipeline', 'examples/agent-sandbox', 'examples/nightly-report', 'examples/postgres-api', 'examples/bucket-inference', 'examples/locked-down-agent'],
      },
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
