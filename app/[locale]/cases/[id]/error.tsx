'use client';

import { useEffect } from 'react';
import { Link } from '@/i18n/navigation';

export default function CaseError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the snag so a persistent failure (vs. a one-off hiccup the reads
    // now retry through) is actually diagnosable instead of silently swallowed.
    console.error('[cases/[id]] failed to load case', error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[430px] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="type-display-xl text-[1.5rem]">We hit a snag loading your case</h1>
      <p className="text-[0.9375rem] leading-relaxed text-[var(--ink-muted)]">
        Your case and documents are safe — nothing was lost. This is usually a brief connection hiccup.
      </p>
      <button
        type="button"
        onClick={reset}
        className="u-btn u-btn-primary min-h-[48px] px-6 text-[0.9375rem] font-semibold"
      >
        Try again
      </button>
      <Link href="/my-case" className="min-h-[44px] text-[0.9375rem] font-medium text-[var(--ink-muted)] underline">
        Back to my case
      </Link>
    </main>
  );
}
