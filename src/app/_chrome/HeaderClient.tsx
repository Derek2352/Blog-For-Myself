'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Download, Menu, Search, X } from 'lucide-react';
import { site } from '@/data/site';
import ThemeToggle from './ThemeToggle';
import A11yControls from './A11yControls';

export interface HeaderRoom {
  slug: string;
  href: string;
  label: string;
  count: number;
}

export interface SearchItem {
  slug: string;
  href: string;
  title: string;
  label: string;
  date: string;
  summary: string;
  tags: string[];
}

export default function HeaderClient({
  rooms,
  searchItems,
}: {
  rooms: HeaderRoom[];
  searchItems: SearchItem[];
}) {
  const pathname = usePathname() ?? '/';
  const here = pathname.replace(/\/?$/, '/');
  const dialog = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const head = useRef<HTMLElement>(null);
  const menuId = useId();
  const [q, setQ] = useState('');
  const [workOpen, setWorkOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeAll = () => {
    setWorkOpen(false);
    setMobileOpen(false);
    if (dialog.current?.open) dialog.current.close();
  };

  const openSearch = () => {
    setWorkOpen(false);
    setMobileOpen(false);
    setQ('');
    dialog.current?.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  useEffect(() => {
    closeAll();
  }, [pathname]);

  useEffect(() => {
    const onOpenSearch = (e: Event) => {
      e.preventDefault();
      openSearch();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWorkOpen(false);
        setMobileOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!head.current?.contains(e.target as Node)) {
        setWorkOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('astra-open-search', onOpenSearch);
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('astra-open-search', onOpenSearch);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, []);

  const roomSlugs = new Set(rooms.map((r) => r.href));
  const isWorkActive =
    here === '/work/' ||
    roomSlugs.has(here) ||
    here.startsWith('/entry/') ||
    here.startsWith('/log/');
  const isTimelineActive = here === '/timeline/' || here === '/monthly/';

  const needle = q.trim().toLowerCase();
  const results = needle
    ? searchItems.filter((p) =>
        [p.label, p.title, p.summary, ...p.tags].join(' ').toLowerCase().includes(needle),
      )
    : searchItems.slice(0, 8);

  return (
    <header ref={head} className="astra-header">
      <div className="wrap astra-header-row">
        <Link onClick={closeAll} className="astra-brand" href="/" prefetch={false} aria-label={`${site.name} - home`}>
          <svg viewBox="0 0 46 44" fill="currentColor" aria-hidden="true">
            <path d="M5 19 Q3 1 7 2 Q11 2 18 10 Q23 9 28 10 Q37 1 40 2 Q42 5 41 19 C49 38 35 42 23 42 S-3 38 5 19" />
            <g fill="var(--color-ground)">
              <ellipse cx="15" cy="25" rx="2.3" ry="3.3" />
              <ellipse cx="31" cy="25" rx="2.3" ry="3.3" />
              <path d="M21 29h4l-2 2z" />
            </g>
          </svg>
          <span>{site.title}</span>
        </Link>

        <nav aria-label="Site" className={`astra-nav${mobileOpen ? ' open' : ''}`}>
          <Link onClick={closeAll} data-active={here === '/' ? 'true' : undefined} href="/" prefetch={false}>
            Home
          </Link>

          <div className="astra-dropdown">
            <button
              type="button"
              data-active={isWorkActive ? 'true' : undefined}
              onClick={() => setWorkOpen((v) => !v)}
              aria-expanded={workOpen}
              aria-controls={menuId}
            >
              Work <ChevronDown size={15} aria-hidden="true" />
            </button>
            {workOpen && (
              <div id={menuId} className="astra-menu">
                <Link
                  href="/work/"
                  prefetch={false}
                  className="astra-menu-all"
                  onClick={closeAll}
                  data-active={here === '/work/' ? 'true' : undefined}
                >
                  <span>All work</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                {rooms.map((c) => (
                  <Link
                    key={c.slug}
                    href={c.href}
                    prefetch={false}
                    onClick={closeAll}
                    data-active={here === c.href ? 'true' : undefined}
                  >
                    <span>{c.label}</span>
                    <span className="astra-menu-count">{c.count}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            onClick={closeAll}
            data-active={isTimelineActive ? 'true' : undefined}
            href="/timeline/"
            prefetch={false}
          >
            Timeline
          </Link>

          <Link
            onClick={closeAll}
            data-active={here === '/about/' ? 'true' : undefined}
            href="/about/"
            prefetch={false}
          >
            About
          </Link>

          <Link
            className="astra-mobile-only"
            onClick={closeAll}
            data-active={here === '/search/' ? 'true' : undefined}
            href="/search/"
            prefetch={false}
          >
            Full search
          </Link>

          <a className="astra-mobile-only" href={site.cvPath} download>
            Download CV <Download size={16} aria-hidden="true" />
          </a>
        </nav>

        <div className="astra-actions">
          <button
            type="button"
            className="astra-action-btn tap-safe"
            aria-label="Search"
            title="Search (press /)"
            onClick={openSearch}
          >
            <Search className="size-5" strokeWidth={1.85} aria-hidden="true" />
          </button>
          <A11yControls />
          <ThemeToggle />
          <span className="astra-divider" aria-hidden="true" />
          <a className="astra-cv" download href={site.cvPath}>
            CV <Download size={15} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="astra-action-btn astra-mobile-only tap-safe"
            onClick={() => {
              setWorkOpen(false);
              setMobileOpen((v) => !v);
            }}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="size-5" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Menu className="size-5" strokeWidth={1.85} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <dialog
        ref={dialog}
        className="astra-dialog"
        aria-label="Quick search"
        onClick={(e) => {
          if (e.target === dialog.current) closeAll();
        }}
      >
        <div className="astra-search">
          <div className="astra-search-bar">
            <Search size={19} strokeWidth={1.85} aria-hidden="true" />
            <input
              ref={inputRef}
              placeholder="Search work, topics, or tags..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search work"
            />
            <button
              type="button"
              className="astra-action-btn"
              aria-label="Close search"
              onClick={closeAll}
            >
              <X size={19} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>
          <section className="astra-search-results">
            {results.map((p) => (
              <Link onClick={closeAll} key={p.slug} href={p.href} prefetch={false}>
                <small>
                  {p.label} · {p.date}
                </small>
                <strong>{p.title}</strong>
                {p.summary && <span className="astra-search-summary">{p.summary}</span>}
              </Link>
            ))}
            {!results.length && <p className="astra-search-empty">No matches. Try another keyword.</p>}
          </section>
          <div className="astra-search-foot">
            <Link href="/search/" prefetch={false} onClick={closeAll}>
              Open full-text archive search <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <span className="astra-search-hint">esc to close</span>
          </div>
        </div>
      </dialog>
    </header>
  );
}
