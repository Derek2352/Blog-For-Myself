'use client';

import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { THEME_KEY, syncThemeColor } from '@/lib/theme';
import { motionReduced } from '@/lib/a11y-prefs';

type StartViewTransition = (update: () => void) => {
  ready: Promise<void>;
  finished: Promise<void>;
};

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDark(isDark);
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    setMounted(true);
    syncThemeColor();
  }, []);

  const flip = () => {
    const next = document.documentElement.classList.toggle('dark');
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
    } catch {}
    setDark(next);
    syncThemeColor();
  };

  const toggle = () => {
    const start = (document as Document & { startViewTransition?: StartViewTransition })
      .startViewTransition;
    const el = button.current;
    if (!start || !el || motionReduced()) {
      flip();
      return;
    }
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.classList.add('theme-vt');
    const t = start.call(document, flip);
    t.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          {
            duration: 650,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});
    t.finished.finally(() => root.classList.remove('theme-vt'));
  };

  return (
    <button
      id="theme-toggle"
      ref={button}
      type="button"
      onClick={toggle}
      aria-pressed={mounted ? dark : undefined}
      className="astra-action-btn tap-safe"
      aria-label="Toggle dark mode"
    >
      <Moon className="size-5 dark:hidden" strokeWidth={1.85} aria-hidden="true" />
      <Sun className="hidden size-5 dark:block" strokeWidth={1.85} aria-hidden="true" />
    </button>
  );
}
