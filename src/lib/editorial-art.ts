/**
 * Custom editorial WebP artwork for the hero and the three lead Selected Work cards.
 *
 * Kept separate from `src/content/entries/<slug>/images/cover.svg` so the underlying Blender
 * studio still-life pipeline (`tests/art-render.test.ts` and `npm run covers`) stays intact,
 * while the site showcases the bespoke editorial harbour series on the hero, About page, and
 * lead cards.
 */
import type { StaticImage } from '@/server/content-fs';

export interface EditorialArtwork {
  image: StaticImage;
  alt: string;
  credit: string;
  badgeLabel?: string;
}

export const HARBOUR_ART: EditorialArtwork = {
  image: {
    src: '/harbour.webp',
    width: 1344,
    height: 756,
    format: 'webp',
  },
  alt: 'A black cat sitting on a sunlit balcony overlooking Hong Kong and Victoria Harbour',
  credit: 'Editorial illustration of Victoria Harbour.',
};

/** Tighter crop without the hero's left text gutter, for the standalone figure on /about/. */
export const HARBOUR_ABOUT_ART: EditorialArtwork = {
  image: {
    src: '/harbour-about.webp',
    width: 1021,
    height: 756,
    format: 'webp',
  },
  alt: 'A black cat sitting on a sunlit balcony overlooking Hong Kong and Victoria Harbour',
  credit: 'Editorial illustration of Victoria Harbour.',
};

/** Lead Selected Work order (matches the redesign's opening carousel trio). */
export const EDITORIAL_COVERS: Record<string, EditorialArtwork> = {
  'bloomberg-global-trading-challenge-2025': {
    image: { src: '/trading.webp', width: 1344, height: 756, format: 'webp' },
    alt: 'Editorial illustration of an analyst desk beside a harbour window with an abstract rising candlestick chart, a brass banker lamp, sketchbook and fountain pen.',
    credit: 'Editorial concept illustration. Not a screenshot of the Bloomberg Terminal.',
  },
  'from-cherry-to-cup': {
    image: { src: '/film.webp', width: 1344, height: 756, format: 'webp' },
    alt: 'Editorial illustration of a red coffee cherry, roasted beans, and a ribbon of espresso pouring into a ceramic mug with heart latte art.',
    credit: 'Editorial concept illustration. Not a frame from the competition film.',
    badgeLabel: 'AI film',
  },
  'hubei-tech-innovation-delegation-2026': {
    image: { src: '/hubei.webp', width: 1344, height: 756, format: 'webp' },
    alt: 'Editorial illustration at dusk showing misty Central China mountain ridges, a suspension bridge across the Yangtze, and a modern research campus with glowing cobalt fiber-optic trails.',
    credit: 'Editorial concept illustration. Not a documentary photograph from the delegation.',
  },
};

export const SELECTED_LEAD_SLUGS = Object.keys(EDITORIAL_COVERS);

export function editorialArtFor(slug: string): EditorialArtwork | null {
  return EDITORIAL_COVERS[slug] ?? null;
}

export function resolveCoverImage(slug: string, fallback: StaticImage): StaticImage {
  return EDITORIAL_COVERS[slug]?.image ?? fallback;
}
