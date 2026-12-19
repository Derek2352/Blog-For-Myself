import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  getEntries,
  getCodes,
  relatedEntries,
  categoryHref,
  entryHref,
  sortForCategory,
  reflectionWritten,
  getEntry,
} from '@/server/content';
import { toAstraCard } from '@/server/card-items';
import { renderMarkdown } from '@/server/markdown';
import { categoryBySlug } from '@/data/categories';
import { resolveWash } from '@/lib/wash';
import { isPlaceholderCover, orientation } from '@/lib/images';
import { artMeta } from '../../../../scripts/cover-art.mjs';
import { isCoverArt, drawnKind } from '@/lib/cover-plate';
import { editorialArtFor, resolveCoverImage } from '@/lib/editorial-art';
import { humanRange } from '@/lib/format';
import { entrySchema, breadcrumbSchema } from '@/lib/schema';
import { SITE_URL, absolute } from '@/lib/site-url';
import MetadataRail from '../../_ui/MetadataRail';
import Gallery from '../../_ui/Gallery';
import VideoEmbed from '../../_ui/VideoEmbed';
import SectionHead from '@/app/_ui/SectionHead';
import AstraCard from '../../_ui/AstraCard';
import TagChip from '../../_ui/TagChip';
import ReadingAids from '../../_ui/ReadingAids';
import PlaneNav from '../../_ui/PlaneNav';
import PageWash from '../../_chrome/PageWash';

export async function generateStaticParams() {
  return (await getEntries()).map((entry) => ({ slug: entry.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) return {};
  const category = categoryBySlug(entry.data.category);
  return {
    title: entry.data.title,
    description: entry.data.summary,
    alternates: { canonical: entryHref(entry) },
    openGraph: {
      type: 'article',
      images: [
        {
          url: `/og/${entry.id}.png`,
          alt: `${entry.data.title} - ${category?.label ?? entry.data.category}`,
        },
      ],
    },
  };
}

export default async function EntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) notFound();

  const [allEntries, codes, related] = await Promise.all([
    getEntries(),
    getCodes(),
    relatedEntries(entry),
  ]);
  const hasReflection = reflectionWritten(entry);
  const html = hasReflection ? await renderMarkdown(entry.body) : '';
  const code = codes.get(`entries:${entry.id}`) ?? 'E-000';
  const category = categoryBySlug(entry.data.category);
  const ogImage = absolute(`/og/${entry.id}.png`);
  const wash = resolveWash(category ?? { slug: entry.data.category });

  const siblings = sortForCategory(
    allEntries.filter((e) => e.data.category === entry.data.category),
  );
  const index = siblings.findIndex((e) => e.id === entry.id);
  const prev = index > 0 ? siblings[index - 1] : undefined;
  const next = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : undefined;

  const editorial = editorialArtFor(entry.id);
  const cover = resolveCoverImage(entry.id, entry.data.cover);
  const placeholderCover = !editorial && isPlaceholderCover(entry.data.cover);
  const drawn = editorial ? undefined : drawnKind(entry.id);
  const art = editorial
    ? { alt: editorial.alt, credit: editorial.credit }
    : isCoverArt(entry.id) && entry.data.art
      ? artMeta(entry.data.art)
      : null;

  const relatedCards = related.map(toAstraCard);

  const schemas = [
    entrySchema(entry, {
      url: absolute(entryHref(entry)),
      image: ogImage,
      categoryLabel: category?.label ?? entry.data.category,
    }),
    breadcrumbSchema(new URL(SITE_URL), [
      { name: 'Home', path: '/' },
      { name: category?.label ?? entry.data.category, path: categoryHref(entry.data.category) },
      { name: entry.data.title, path: entryHref(entry) },
    ]),
  ];

  return (
    <>
      <PageWash hue={wash.hue} tab={entry.data.category} />
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s).replace(/</g, '\\u003c') }}
        />
      ))}
      <ReadingAids />
      <article className="wrap astra-inner" data-pagefind-body>
        <span className="sr-only" data-pagefind-filter="type">
          Entry
        </span>
        <header className="entry-head">
          <div className="astra-entry-eyebrow">
            {category && (
              <Link
                href={categoryHref(category.slug)}
                prefetch={false}
                className="astra-back-link"
                data-pagefind-filter="category"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                {category.label}
              </Link>
            )}
            <span className="rail">
              {code}
              {entry.data.draft && <span className="text-signal-text"> · draft</span>}
            </span>
          </div>
          <h1 className="astra-page-h1 mt-3">{entry.data.title}</h1>
          <p className="astra-entry-meta tabular-nums">
            {humanRange(entry.data.date, entry.data.endDate)}
            {entry.data.role && ` · ${entry.data.role}`}
          </p>
          <p className="astra-page-lede">{entry.data.summary}</p>
          {entry.data.note && (
            <blockquote className="entry-note mt-8">
              <p className="font-display text-quote italic">
                <span className="text-accent" aria-hidden="true">
                  “
                </span>
                {entry.data.note}
                <span className="text-accent" aria-hidden="true">
                  ”
                </span>
              </p>
            </blockquote>
          )}
          {(entry.data.role || entry.data.tags.length > 0) && (
            <div className="mt-5 flex flex-wrap items-center gap-2 lg:hidden">
              {entry.data.role && (
                <span className="rail rounded-pill border border-accent px-3 py-1 text-accent">
                  {entry.data.role}
                </span>
              )}
              {entry.data.tags.map((tag) => (
                <TagChip key={tag} tag={tag} />
              ))}
            </div>
          )}
        </header>

        {entry.data.video ? (
          <div className="mt-9" data-drawn={drawn} data-vt-target="picture">
            <VideoEmbed url={entry.data.video} title={entry.data.title} poster={cover} />
          </div>
        ) : (
          <figure className="astra-figure mt-10">
            <div
              className={`frame mat overflow-hidden${drawn || editorial ? '' : ' blurup'}`}
              data-drawn={drawn}
              data-vt-target="picture"
            >
              <img
                src={cover.src}
                alt={art ? art.alt : `${entry.data.title} cover image`}
                width={cover.width}
                height={cover.height}
                className={[
                  orientation(cover) === 'wide' ? 'w-full' : 'mx-auto w-auto max-h-[75vh]',
                  placeholderCover && !art ? 'max-h-[13rem] object-cover sm:max-h-[15rem]' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                loading="eager"
                fetchPriority="high"
              />
            </div>
            {art && <figcaption className="astra-figcaption">{art.credit}</figcaption>}
          </figure>
        )}

        <div className="mt-14 grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-16">
          {hasReflection ? (
            <div
              className="prose-reflection astra-prose min-w-0 lg:order-2"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <div className="min-w-0 self-start border-t border-line pt-6 lg:order-2">
              <p className="font-display text-quote italic">
                The full reflection is still being written.
              </p>
              <p className="mt-3 max-w-prose text-small text-muted">
                The words for this one are coming; the metadata rail alongside has the facts meanwhile.
              </p>
            </div>
          )}
          <MetadataRail entry={entry} code={code} />
        </div>

        {entry.data.gallery.length > 0 && (
          <section className="mt-section" aria-labelledby="gallery-h">
            <SectionHead id="gallery-h" kicker="gallery" title="Frames" />
            <div className="mt-8">
              <Gallery images={entry.data.gallery} id={entry.id} />
            </div>
          </section>
        )}

        {(prev || next) && (
          <nav
            className="entry-pager"
            aria-label={`More in ${category?.label ?? entry.data.category}`}
            data-pagefind-ignore
          >
            {[
              { e: prev, dir: 'prev' as const },
              { e: next, dir: 'next' as const },
            ].map(({ e, dir }) => {
              if (!e) return <span key={dir} className="hidden sm:block" />;
              const thumb = resolveCoverImage(e.id, e.data.cover);
              const thumbDrawn = editorialArtFor(e.id) ? undefined : drawnKind(e.id);
              return (
                <Link
                  key={dir}
                  href={entryHref(e)}
                  data-plane={dir}
                  className={`pager-link group pager-${dir}`}
                >
                  <span className="pager-thumb frame" aria-hidden="true" data-drawn={thumbDrawn}>
                    <img
                      src={thumb.src}
                      alt=""
                      width={thumb.width}
                      height={thumb.height}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="pager-text">
                    <span className="rail">
                      {dir === 'prev'
                        ? `← previous · ${codes.get(`entries:${e.id}`) ?? ''}`
                        : `${codes.get(`entries:${e.id}`) ?? ''} · next →`}
                    </span>
                    <span className="pager-title font-display text-heading">{e.data.title}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
        )}
        <PlaneNav
          prevHref={prev ? entryHref(prev) : undefined}
          nextHref={next ? entryHref(next) : undefined}
        />

        {relatedCards.length > 0 && (
          <section className="mt-section" aria-labelledby="related-h" data-pagefind-ignore>
            <SectionHead id="related-h" kicker="related" title="Nearby frames" />
            <div className="astra-grid mt-8">
              {relatedCards.map((item) => (
                <AstraCard key={item.slug} item={item} />
              ))}
            </div>
          </section>
        )}

        <div className="mt-12" data-pagefind-ignore>
          <Link className="astra-primary" href="/work/" prefetch={false}>
            <ArrowLeft size={16} aria-hidden="true" />
            All work
          </Link>
        </div>
      </article>
    </>
  );
}
