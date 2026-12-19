import Link from 'next/link';
import {
  ArrowUpRight,
  Briefcase,
  Film,
  Heart,
  Layers,
  MessageCircle,
  Plane,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';

export interface AstraCardItem {
  slug: string;
  href: string;
  title: string;
  dateLabel: string;
  category: string;
  categoryLabel: string;
  badgeLabel?: string;
  role?: string;
  image: { src: string; width: number; height: number };
  drawn?: 'render' | 'plate' | 'art';
  draft?: boolean;
}

const BADGE_MAP: Record<string, { label: string; Icon: typeof Trophy }> = {
  competitions: { label: 'Competition', Icon: Trophy },
  'study-trips': { label: 'Study trip', Icon: Plane },
  'creative-ai': { label: 'AI project', Icon: Layers },
  experience: { label: 'Experience', Icon: Briefcase },
  community: { label: 'Community', Icon: Heart },
  leadership: { label: 'Leadership', Icon: Users },
  career: { label: 'Mentorship', Icon: MessageCircle },
  'leisure-time': { label: 'Leisure', Icon: Sparkles },
};

export default function AstraCard({
  item,
  eager = false,
}: {
  item: AstraCardItem;
  eager?: boolean;
}) {
  const mapped = BADGE_MAP[item.category] ?? { label: item.categoryLabel, Icon: Layers };
  const isFilmBadge = item.badgeLabel === 'AI film';
  const Icon = isFilmBadge ? Film : mapped.Icon;
  const badgeText = item.badgeLabel ?? mapped.label;

  return (
    <Link className="astra-card group" href={item.href} prefetch={false}>
      <div className="astra-picture" data-drawn={item.drawn} data-vt="picture">
        <img
          src={item.image.src}
          alt=""
          width={item.image.width}
          height={item.image.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        <span className="astra-badge">
          <Icon size={14} aria-hidden="true" />
          {badgeText}
        </span>
      </div>
      <small className="astra-card-meta tabular-nums">
        <span>{item.dateLabel}</span>
        {item.role && (
          <>
            <span aria-hidden="true"> · </span>
            <span className="astra-card-role" title={item.role}>
              {item.role}
            </span>
          </>
        )}
        {item.draft && <span className="text-signal-text"> · draft</span>}
      </small>
      <h3 className="astra-card-title" data-vt="word">
        <span>{item.title}</span>
        <ArrowUpRight className="astra-card-arrow" size={20} aria-hidden="true" />
      </h3>
    </Link>
  );
}
