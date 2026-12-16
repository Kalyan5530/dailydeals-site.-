import { STORES, storeUrl, type LinkOpts, type StoreId } from '../site.config';

const warned = new Set<string>();
function warnOnce(msg: string) {
  if (warned.has(msg)) return;
  warned.add(msg);
  console.warn(`[deals] ${msg}`);
}

/** Affiliate href for a deal or alt offer; null (and a build warning) when its store isn't set up. */
export function dealHref(d: LinkOpts & { title: string }): string | null {
  const store = (d.store ?? 'amazon') as StoreId;
  if (!STORES[store].active) {
    warnOnce(`${STORES[store].name} is not set up in src/site.config.ts; skipping its link for "${d.title}"`);
    return null;
  }
  const href = storeUrl({ ...d, search: d.search ?? d.title });
  if (!href) warnOnce(`${STORES[store].name} has no affid/linkTemplate, so "${d.title}" needs a \`link:\`; skipping it`);
  return href;
}

/** Deals whose store is live, in order. */
export const visibleDeals = <T extends LinkOpts & { title: string }>(deals: T[]) =>
  deals.filter((d) => dealHref(d) !== null);
