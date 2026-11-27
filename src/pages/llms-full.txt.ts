import type { APIRoute } from 'astro';
import { allPages, SITE } from '../lib/markdown';

export const GET: APIRoute = async () => {
  const pages = await allPages();
  const text = pages.map((p) => `<!-- ${SITE}/${p.path}/ -->\n${p.markdown}`).join('\n\n---\n\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
