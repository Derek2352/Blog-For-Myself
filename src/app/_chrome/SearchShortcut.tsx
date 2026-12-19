'use client';

/**
 * "/" opens the instant header search modal from anywhere (unless typing or shortcuts are disabled).
 * Falls back to /search/ if no modal listener handles the event.
 */
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { shortcutsDisabled } from '@/lib/a11y-prefs';

export default function SearchShortcut() {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (shortcutsDisabled()) return;
      const target = e.target as HTMLElement | null;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      const event = new CustomEvent('astra-open-search', { cancelable: true });
      const unhandled = window.dispatchEvent(event);
      if (unhandled) router.push('/search/');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [router]);
  return null;
}
