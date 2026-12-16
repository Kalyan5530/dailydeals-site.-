import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts } from '../../../lib/posts';
import { renderCard } from '../../../lib/card-image';

// /img/og/<slug>.png (1200x630), /img/pin/<slug>.png (1000x1500), /img/ig/<slug>.png (1080x1350)
export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPosts();
  return posts.flatMap((post) =>
    (['og', 'pin', 'ig'] as const).map((format) => ({ params: { format, slug: post.id }, props: { post, format } })),
  );
};

export const GET: APIRoute = async ({ props }) => {
  const { post, format } = props as any;
  const png = await renderCard({ title: post.data.title, category: post.data.category, count: post.data.deals.length, format });
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
