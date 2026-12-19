import { site } from '@/data/site';
import { categoryBySlug } from '@/data/categories';
import { getEntries, getLogs, getNavTree } from '@/server/content';
import { categoryHref, entryHref, logHref } from '@/lib/content-core';
import HeaderClient, { type HeaderRoom, type SearchItem } from './HeaderClient';

function shortMonthYear(d: Date): string {
  return d.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default async function Header() {
  const [entries, logs, tabs] = await Promise.all([getEntries(), getLogs(), getNavTree(1)]);

  const rooms: HeaderRoom[] = tabs
    .filter((t) => t.entryCount > 0)
    .map((t) => ({
      slug: t.slug,
      href: categoryHref(t.slug),
      label: t.label,
      count: t.entryCount,
    }));

  const searchItems: SearchItem[] = [
    ...entries.map((e) => ({
      slug: `e-${e.id}`,
      href: entryHref(e),
      title: e.data.title,
      label: categoryBySlug(e.data.category)?.label ?? e.data.category,
      date: shortMonthYear(e.data.date),
      summary: e.data.summary,
      tags: e.data.tags,
    })),
    ...logs
      .map((l) => {
        const href = logHref(l);
        if (!href) return null;
        return {
          slug: `l-${l.id}`,
          href,
          title: l.data.title,
          label: categoryBySlug(l.data.category)?.label ?? l.data.category,
          date: shortMonthYear(l.data.date),
          summary: l.data.summary ?? '',
          tags: l.data.tags,
        };
      })
      .filter((x): x is SearchItem => x !== null),
  ];

  return (
    <>
      <HeaderClient rooms={rooms} searchItems={searchItems} />
      <p className="sr-only">{site.tagline}</p>
    </>
  );
}
