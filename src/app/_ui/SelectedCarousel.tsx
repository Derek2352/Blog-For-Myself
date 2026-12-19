'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import AstraCard, { type AstraCardItem } from './AstraCard';

export default function SelectedCarousel({ items }: { items: AstraCardItem[] }) {
  const [idx, setIdx] = useState(0);
  if (items.length === 0) return null;

  const visible =
    items.length <= 3
      ? items
      : [...items.slice(idx), ...items.slice(0, idx)].slice(0, 3);

  const prev = () => setIdx((i) => (i + items.length - 1) % items.length);
  const next = () => setIdx((i) => (i + 1) % items.length);

  return (
    <section id="selected" className="wrap astra-section" aria-labelledby="selected-h">
      <div className="astra-section-head">
        <h2 id="selected-h" className="astra-section-title">
          Selected work
          <svg className="astra-rays" viewBox="0 0 36 36" aria-hidden="true">
            <path d="M5 20L10 4M14 24L27 11M18 32L34 29" />
          </svg>
        </h2>
        <Link className="astra-view-all" href="/work/" prefetch={false}>
          View all work <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
        {items.length > 1 && (
          <div className="astra-carousel-controls">
            <button
              type="button"
              className="astra-circle-btn tap-safe"
              aria-label="Previous work"
              onClick={prev}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="astra-circle-btn tap-safe"
              aria-label="Next work"
              onClick={next}
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="astra-grid astra-carousel" aria-live="polite" key={idx}>
        {visible.map((item, i) => (
          <AstraCard key={item.slug} item={item} eager={i < 3} />
        ))}
      </div>
    </section>
  );
}
