import { getCollection, type CollectionEntry } from 'astro:content';
import { operationMarkdown, operations } from './openapi.mjs';
import { tabs } from '../nav.mjs';

export const SITE = 'https://docs.tensorbase.ai';

/** A docs page as plain Markdown: front matter and MDX imports removed. */
export function pageMarkdown(entry: CollectionEntry<'docs'>) {
  // MDX component imports only (Python imports in code blocks stay).
  const body = (entry.body ?? '')
    .replace(/^import\s+.+\s+from\s+['"][^'"]+['"];?[ \t]*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const head = [`# ${entry.data.title}`];
  if (entry.data.description) head.push('', `> ${entry.data.description}`);
  return head.join('\n') + '\n\n' + body + '\n';
}

export const mdPath = (id: string) => (id === 'index' || id === '' ? 'index' : id);

export async function allPages() {
  // In navigation order.
  const order: string[] = tabs.flatMap((t) => t.sidebar.flatMap((g) => g.items.filter((i): i is string => typeof i === 'string')));
  const rank = (id: string) => {
    const i = order.indexOf(id);
    return i < 0 ? order.length : i;
  };
  const docs = (await getCollection('docs')).sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
  return [
    ...docs.map((e) => ({ path: mdPath(e.id), title: e.data.title, description: e.data.description ?? '', markdown: pageMarkdown(e) })),
    ...operations().map((op) => ({ path: `api-reference/${op.slug}`, title: `${op.summary} (${op.method} ${op.path})`, description: (op.description || '').split('\n')[0], markdown: operationMarkdown(op) })),
  ];
}
