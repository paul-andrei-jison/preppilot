'use client';

// error.tsx must be a Client Component — Next.js passes reset() as a prop.
// It catches errors thrown during rendering of sibling page.tsx.

import { useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Log digest (production) or message (dev) — never expose to the UI.
    console.error('[PrepPilot] Page error:', error.digest ?? error.message);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-20 sm:px-6 lg:px-8 flex flex-col items-center text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 mb-5">
        <AlertCircle size={22} className="text-red-500" />
      </span>
      <h2 className="text-lg font-semibold text-zinc-900">Something went wrong</h2>
      <p className="mt-2 text-sm text-zinc-500 max-w-sm">
        We couldn&apos;t load your college list. This is usually a temporary issue.
      </p>
      <button
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
      >
        Try again
      </button>
    </main>
  );
}
