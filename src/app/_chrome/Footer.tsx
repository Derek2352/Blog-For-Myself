import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { site } from '@/data/site';

export default function Footer() {
  const year = new Date().getFullYear();
  const linkedin: string = site.linkedin;

  return (
    <footer className="astra-footer">
      <div className="wrap astra-footer-row">
        <span className="astra-footer-copy">
          © {year} {site.title}
        </span>
        <nav className="footer-nav astra-footer-links" aria-label="Footer">
          <Link href="/work/" prefetch={false}>Work</Link>
          <Link href="/monthly/" prefetch={false}>Monthly log</Link>
          <Link href="/tags/" prefetch={false}>Tags</Link>
          <Link href="/colophon/" prefetch={false}>Colophon</Link>
          <Link href="/system/" prefetch={false}>System</Link>
          <a href={site.github} target="_blank" rel="noopener">
            GitHub <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener">
              LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
          <a href={`mailto:${site.email}`}>
            Email <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <a href="/rss.xml">RSS</a>
        </nav>
      </div>
    </footer>
  );
}
