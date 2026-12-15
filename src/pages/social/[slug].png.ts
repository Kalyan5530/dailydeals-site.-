import type { APIRoute } from 'astro';
import { getPosts } from '../../lib/posts';
import { CATEGORIES } from '../../site.config';
import { cardSvg, renderPng } from '../../lib/socialImage';

export async function getStaticPaths() {
  return (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));
}
export const GET: APIRoute = ({ props }) => {
  const d = (props as any).post.data;
  const category = CATEGORIES.find((c) => c.slug === d.category)?.name ?? '';
  const picks = d.deals.map((x: { title: string }) => x.title);
  return new Response(renderPng(cardSvg({ title: d.title, category, picks })), { headers: { 'Content-Type': 'image/png' } });
};
