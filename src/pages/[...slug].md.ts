import type { APIRoute, GetStaticPaths } from 'astro';
import { allPages } from '../lib/markdown';

export const getStaticPaths: GetStaticPaths = async () =>
  (await allPages()).map((p) => ({ params: { slug: p.path }, props: { markdown: p.markdown } }));

export const GET: APIRoute = ({ props }) =>
  new Response(props.markdown as string, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
