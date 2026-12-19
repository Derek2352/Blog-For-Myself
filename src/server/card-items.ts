import { categoryBySlug } from '@/data/categories';
import { entryHref } from '@/lib/content-core';
import { drawnKind } from '@/lib/cover-plate';
import { editorialArtFor, resolveCoverImage } from '@/lib/editorial-art';
import type { Entry } from '@/server/content';
import type { AstraCardItem } from '@/app/_ui/AstraCard';
import type { PostRowItem } from '@/app/_ui/PostRows';

export function shortMonthYear(d: Date): string {
  return d.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function toAstraCard(entry: Entry): AstraCardItem {
  const art = editorialArtFor(entry.id);
  const category = categoryBySlug(entry.data.category);
  const image = resolveCoverImage(entry.id, entry.data.cover);
  return {
    slug: entry.id,
    href: entryHref(entry),
    title: entry.data.title,
    dateLabel: shortMonthYear(entry.data.date),
    category: entry.data.category,
    categoryLabel: category?.label ?? entry.data.category,
    badgeLabel: art?.badgeLabel,
    role: entry.data.role,
    image: { src: image.src, width: image.width, height: image.height },
    /* Custom WebP illustrations stay unfiltered in dark mode; drawn SVGs keep their drawnKind. */
    drawn: art ? undefined : drawnKind(entry.id),
    draft: entry.data.draft,
  };
}

export function toPostRow(entry: Entry): PostRowItem {
  const category = categoryBySlug(entry.data.category);
  return {
    slug: entry.id,
    href: entryHref(entry),
    title: entry.data.title,
    dateLabel: shortMonthYear(entry.data.date),
    categoryLabel: category?.label ?? entry.data.category,
  };
}
