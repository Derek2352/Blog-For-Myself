import type { Metadata } from 'next';
import Link from 'next/link';
import { getEntries, getLogs, getCodes, toFeed, groupByPeriod } from '@/server/content';
import PeriodGroup from '../_ui/PeriodGroup';
import JumpRail from '../_ui/JumpRail';
import PageWash from '../_chrome/PageWash';

export const metadata: Metadata = {
  title: 'Monthly log & highlights',
  description: 'Everything, entries and monthly logs, grouped by period and month, newest first.',
  alternates: { canonical: '/monthly/' },
};

export default async function MonthlyPage() {
  const [entries, logs, codes] = await Promise.all([getEntries(), getLogs(), getCodes()]);
  const groups = groupByPeriod(toFeed(entries, logs));

  return (
    <>
      <PageWash hue={32} />
      <div className="wrap astra-inner">
        <header>
          <p className="kicker">period · month · item</p>
          <h1 className="astra-page-h1 mt-2">Monthly log</h1>
          <p className="astra-page-lede">
            Substantial entries and lighter monthly notes, side by side. Months group into named
            seasons where defined and stand alone where not.
          </p>
          <nav className="astra-chips" aria-label="View mode">
            <Link href="/timeline/" prefetch={false}>By year</Link>
            <Link data-active="true" href="/monthly/" prefetch={false}>
              By month
            </Link>
          </nav>
        </header>

        {groups.length > 0 ? (
          <div className="mt-10 gap-8 lg:grid lg:grid-cols-[10rem_1fr]">
            <JumpRail
              label="Jump to period"
              items={groups.map((group) => ({
                id: `period-${group.ref.id}`,
                label: group.ref.label,
              }))}
            />
            <div className="min-w-0 space-y-16">
              {groups.map((group) => (
                <PeriodGroup key={group.ref.id} group={group} codes={codes} showCategory />
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-8 text-muted">Nothing here yet.</p>
        )}
      </div>
    </>
  );
}
