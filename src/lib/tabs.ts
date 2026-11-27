import { tabs } from '../nav.mjs';

type Entry = { type: 'link' | 'group'; label: string; isCurrent?: boolean; entries?: Entry[] };

const hasCurrent = (e: Entry): boolean => (e.type === 'link' ? !!e.isCurrent : (e.entries ?? []).some(hasCurrent));

/** The top-level sidebar group of the current page, and the tab it belongs to. */
export function locate(sidebar: Entry[]) {
  const group = sidebar.find((e) => e.type === 'group' && hasCurrent(e));
  const tab = (group && tabs.find((t) => t.sidebar.some((g) => g.label === group.label))) ?? tabs[0];
  return { tab, group: group?.label ?? null };
}

export { tabs };
