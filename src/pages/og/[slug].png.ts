import type { APIRoute } from 'astro';
import { getPosts } from '../../lib/posts';
import { CATEGORIES } from '../../site.config';
import { ogSvg, renderPng } from '../../lib/socialImage';

export async function getStaticPaths() {
  return (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));
}
export const GET: APIRoute = ({ props }) => {
  const d = (props as any).post.data;
  const category = CATEGORIES.find((c) => c.slug === d.category)?.name ?? '';
  return new Response(renderPng(ogSvg({ title: d.title, category })), { headers: { 'Content-Type': 'image/png' } });
};
