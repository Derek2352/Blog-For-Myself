import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export interface PostRowItem {
  slug: string;
  href: string;
  title: string;
  dateLabel: string;
  categoryLabel: string;
}

export default function PostRows({ items }: { items: PostRowItem[] }) {
  return (
    <div className="astra-rows">
      {items.map((p) => (
        <Link key={p.slug} href={p.href} prefetch={false} className="astra-row">
          <small className="astra-row-date tabular-nums">{p.dateLabel}</small>
          <strong className="astra-row-title" data-vt="word">
            {p.title}
          </strong>
          <span className="astra-row-cat">{p.categoryLabel}</span>
          <ArrowUpRight className="astra-row-arrow" size={19} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}
