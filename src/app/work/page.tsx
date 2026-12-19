import type { Metadata } from 'next';
import Link from 'next/link';
import { categoryHref, getCategoryIndex, getEntries } from '@/server/content';
import { toAstraCard } from '@/server/card-items';
import AstraCard from '../_ui/AstraCard';

export const metadata: Metadata = {
  title: 'All work',
  description: 'Every published competition, AI project, study trip, internship, and community reflection.',
  alternates: { canonical: '/work/' },
};

export default async function WorkPage() {
  const [entries, index] = await Promise.all([getEntries(), getCategoryIndex()]);
  const rooms = index.filter((c) => c.entryCount > 0);
  const cards = entries.map(toAstraCard);

  return (
    <div className="wrap astra-inner">
      <header>
        <h1 className="astra-page-h1">All work</h1>
        <p className="astra-page-lede">
          Competitions, AI films, cross-border study trips, banking experience, and campus leadership.
        </p>
      </header>

      <nav className="astra-chips" aria-label="Filter by category">
        <Link href="/work/" prefetch={false} data-active="true">
          All
        </Link>
        {rooms.map((c) => (
          <Link key={c.slug} href={categoryHref(c.slug)} prefetch={false}>
            {c.label}
          </Link>
        ))}
      </nav>

      <div className="astra-grid">
        {cards.map((item, i) => (
          <AstraCard key={item.slug} item={item} eager={i < 3} />
        ))}
      </div>
    </div>
  );
}
