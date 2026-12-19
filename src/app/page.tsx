import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { getEntries } from '@/server/content';
import { toAstraCard, toPostRow } from '@/server/card-items';
import { HARBOUR_ART, SELECTED_LEAD_SLUGS } from '@/lib/editorial-art';
import { byPinnedOrder } from '@/lib/sort';
import { personSchema } from '@/lib/schema';
import { SITE_URL } from '@/lib/site-url';
import HomeClock from './_ui/HomeClock';
import SelectedCarousel from './_ui/SelectedCarousel';
import PostRows from './_ui/PostRows';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function HomePage() {
  const entries = await getEntries();

  const bySlug = new Map(entries.map((e) => [e.id, e]));
  const leadSet = new Set(SELECTED_LEAD_SLUGS);
  const leadEntries = SELECTED_LEAD_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (e): e is NonNullable<typeof e> => Boolean(e),
  );
  const extraFeatured = entries
    .filter((e) => e.data.featured && !leadSet.has(e.id))
    .sort(byPinnedOrder);
  const selectedEntries = [...leadEntries, ...extraFeatured];
  const selectedCards = (selectedEntries.length > 0 ? selectedEntries : entries.slice(0, 6)).map(
    toAstraCard,
  );
  const latestRows = entries.slice(0, 4).map(toPostRow);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema(new URL(SITE_URL))).replace(/</g, '\\u003c'),
        }}
      />

      <div className="wrap">
        <section className="astra-hero" aria-label="Introduction">
          <img
            className="astra-harbour"
            src={HARBOUR_ART.image.src}
            alt={HARBOUR_ART.alt}
            width={HARBOUR_ART.image.width}
            height={HARBOUR_ART.image.height}
            fetchPriority="high"
          />
          <div className="astra-intro" data-ink-reserve>
            <HomeClock />
            <h1 className="astra-hero-h1">
              Hi, I’m{' '}
              <em>
                Derek.
                <svg
                  className="astra-swoosh"
                  viewBox="0 0 220 18"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M2 15Q92 -5 217 9Q223 11 213 12Q108 7 4 18Z" />
                </svg>
              </em>
            </h1>
            <p className="astra-hero-copy">
              A Financial Analysis &amp; FinTech student exploring AI, design, and storytelling.
            </p>
            <div className="astra-hero-buttons">
              <a className="astra-primary" href="#selected">
                Explore work <ArrowDown size={18} aria-hidden="true" />
              </a>
              <Link className="astra-secondary-link" href="/about/" prefetch={false}>
                About me <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <SelectedCarousel items={selectedCards} />

      <section className="wrap astra-section astra-latest" aria-labelledby="lately-h">
        <div className="astra-section-head">
          <h2 id="lately-h" className="astra-section-title">
            Lately
          </h2>
          <Link className="astra-view-all" href="/timeline/" prefetch={false}>
            Full timeline <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <PostRows items={latestRows} />
      </section>
    </>
  );
}
