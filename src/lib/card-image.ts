// Renders share images (Open Graph + Pinterest) at build time. No external services.
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { SITE, CATEGORIES } from '../site.config';

const require = createRequire(import.meta.url);
const font = (f: string) => readFileSync(require.resolve(`@fontsource/noto-sans/files/${f}`));
// Each subset gets its own family name so satori falls back between them (₹ lives in the devanagari/latin-ext subsets).
const fonts = (['latin', 'latin-ext', 'devanagari'] as const).flatMap((sub) =>
  ([400, 800] as const).map((weight) => ({ name: `NS-${sub}`, data: font(`noto-sans-${sub}-${weight}-normal.woff`), weight })),
);
const family = 'NS-latin, NS-latin-ext, NS-devanagari';

const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export async function renderCard(opts: { title: string; category: string; count: number; format: 'og' | 'pin' | 'ig' }) {
  // pin = Pinterest 1000x1500, ig = Instagram feed portrait 1080x1350 (same large type as pin)
  const pin = opts.format !== 'og';
  const [width, height] = opts.format === 'pin' ? [1000, 1500] : opts.format === 'ig' ? [1080, 1350] : [1200, 630];
  const cat = CATEGORIES.find((c) => c.slug === opts.category)?.name ?? '';
  const tree = h(
    'div',
    {
      width, height, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: pin ? 80 : 60, fontFamily: family, boxSizing: 'border-box', color: '#1d1d1f',
      background: 'linear-gradient(135deg, #fff3e8 0%, #ffd2a8 100%)',
    },
    [
      h('div', { display: 'flex', fontSize: pin ? 40 : 30, fontWeight: 800, color: '#ff6b00' }, SITE.name),
      h('div', { display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }, [
        h('div', { display: 'flex', fontSize: pin ? 34 : 26, color: '#d95a00', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2 }, cat),
        h('div', { display: 'block', width: '100%', fontSize: pin ? 84 : 56, fontWeight: 800, lineHeight: 1.12 }, opts.title),
        opts.count ? h('div', { display: 'flex', fontSize: pin ? 38 : 28 }, `${opts.count} handpicked picks on Amazon.in`) : h('div', { display: 'flex' }, ''),
      ]),
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, [
        h('div', { display: 'flex', background: '#ff6b00', color: '#fff', padding: '18px 32px', borderRadius: 16, fontSize: pin ? 38 : 28, fontWeight: 800 }, 'See the deals'),
        h('div', { display: 'flex', fontSize: pin ? 30 : 24, color: '#6b6b70' }, 'dailydealsworldwide.shop'),
      ]),
    ],
  );
  const svg = await satori(tree as any, { width, height, fonts });
  return new Resvg(svg).render().asPng();
}
