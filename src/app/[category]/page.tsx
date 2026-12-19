import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { categories, RESERVED_SLUGS, categoryBySlug } from '@/data/categories';
import {
  categoryHref,
  getCategoryIndex,
  getCodes,
  getEntries,
  getLogs,
  sortForCategory,
  toFeed,
  groupByPeriod,
} from '@/server/content';
import { toAstraCard } from '@/server/card-items';
import { resolveWash } from '@/lib/wash';
import AstraCard from '../_ui/AstraCard';
import PeriodGroup from '../_ui/PeriodGroup';
import SectionHead from '../_ui/SectionHead';
import PageWash from '../_chrome/PageWash';

export function generateStaticParams() {
  for (const c of categories) {
    if ((RESERVED_SLUGS as readonly string[]).includes(c.slug)) {
      throw new Error(
        `Category slug "${c.slug}" collides with a fixed route. Rename it in src/data/categories.ts (reserved: ${RESERVED_SLUGS.join(', ')}).`,
      );
    }
  }
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) return {};
  const [entries, logs] = await Promise.all([getEntries(), getLogs()]);
  const empty =
    entries.filter((e) => e.data.category === slug).length === 0 &&
    logs.filter((l) => l.data.category === slug).length === 0;
  return {
    title: category.label,
    description: category.blurb || undefined,
    alternates: { canonical: categoryHref(slug) },
    openGraph: { images: [{ url: `/og/category/${slug}.png` }] },
    ...(empty ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();

  const [allEntries, allLogs, codes, index] = await Promise.all([
    getEntries(),
    getLogs(),
    getCodes(),
    getCategoryIndex(),
  ]);
  const entries = sortForCategory(allEntries.filter((e) => e.data.category === slug));
  const logs = allLogs.filter((l) => l.data.category === slug);
  const logGroups = groupByPeriod(toFeed([], logs));
  const wash = resolveWash(category);
  const populated = index.filter((c) => c.entryCount > 0);
  const cards = entries.map(toAstraCard);

  const siblings =
    entries.length > 0
      ? []
      : populated
          .filter((c) => c.slug !== slug)
          .sort((a, b) => b.entryCount - a.entryCount || a.label.localeCompare(b.label));

  const here = populated.findIndex((c) => c.slug === slug);
  const pager =
    entries.length > 0 && here >= 0 && populated.length >= 3
      ? ([
          { dir: 'prev', c: populated[(here - 1 + populated.length) % populated.length]! },
          { dir: 'next', c: populated[(here + 1) % populated.length]! },
        ] as const)
      : null;

  return (
    <>
      <PageWash hue={wash.hue} tab={slug} />
      <div className="wrap astra-inner">
        <header>
          <h1 className="astra-page-h1">{category.label}</h1>
          {category.blurb && <p className="astra-page-lede">{category.blurb}</p>}
        </header>

        <nav className="astra-chips" aria-label="Filter by category">
          <Link href="/work/" prefetch={false}>All</Link>
          {populated.map((c) => (
            <Link
              key={c.slug}
              href={categoryHref(c.slug)}
              prefetch={false}
              data-active={c.slug === slug ? 'true' : undefined}
            >
              {c.label}
            </Link>
          ))}
        </nav>

        <section aria-labelledby="entries-h">
          <h2 id="entries-h" className="sr-only">
            Entries
          </h2>
          {cards.length > 0 ? (
            <div className="astra-grid">
              {cards.map((item, i) => (
                <AstraCard key={item.slug} item={item} eager={i < 3} />
              ))}
            </div>
          ) : (
            <div className="max-w-prose">
              <p className="font-display text-quote italic">Nothing here yet.</p>
              <p className="mt-3 text-body text-muted">
                This part of the site is still being filled in. The{' '}
                <Link href="/timeline/" className="text-accent hover:underline">
                  timeline
                </Link>{' '}
                has everything published so far.
              </p>
            </div>
          )}
        </section>

        {siblings.length > 0 && (
          <section className="mt-12" aria-labelledby="siblings-h">
            <h2 id="siblings-h" className="kicker">
              these have things in them
            </h2>
            <div className="astra-chips mt-4">
              {siblings.map((c) => (
                <Link key={c.slug} href={categoryHref(c.slug)} prefetch={false}>
                  {c.label} · {c.entryCount}
                </Link>
              ))}
            </div>
          </section>
        )}

        {logGroups.length > 0 && (
          <section className="mt-section" aria-labelledby="monthly-log-h">
            <SectionHead id="monthly-log-h" kicker="Monthly log" title="Small things, monthly" />
            <div className="mt-8 space-y-12">
              {logGroups.map((group) => (
                <PeriodGroup key={group.ref.id} group={group} codes={codes} headingLevel="h3" />
              ))}
            </div>
          </section>
        )}

        {pager && (
          <nav className="subject-pager mt-section" aria-label="Other subjects">
            {pager.map(({ dir, c }) => (
              <Link
                key={dir}
                href={categoryHref(c.slug)}
                prefetch={false}
                className={`pager group ${dir === 'next' ? 'sm:col-start-2 sm:text-right' : ''}`}
                style={{ ['--hue' as string]: String(resolveWash(c).hue) }}
              >
                <span className="go-link">
                  {dir === 'prev' && (
                    <span aria-hidden="true" className="go-arrow go-arrow-back">
                      ←
                    </span>
                  )}
                  {dir === 'prev' ? 'Previous subject' : 'Next subject'}
                  {dir === 'next' && (
                    <span aria-hidden="true" className="go-arrow">
                      →
                    </span>
                  )}
                </span>
                <span
                  className="mt-2 block font-display text-section transition-colors group-hover:text-accent"
                  data-vt="word"
                >
                  {c.label}
                </span>
                <span className="mt-1 block text-small text-muted">
                  {c.entryCount} {c.entryCount === 1 ? 'entry' : 'entries'}
                </span>
              </Link>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}
