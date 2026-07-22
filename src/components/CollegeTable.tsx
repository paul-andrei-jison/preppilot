import { cn } from '@/lib/utils';
import type { CollegeApplication, CollegeStatus, CollegeTier } from '@/types/college';

// Only render portal links for safe http/https URLs to prevent javascript: XSS.
function isSafeUrl(url: string): boolean {
  return url.startsWith('https://') || url.startsWith('http://');
}

// ---------------------------------------------------------------------------
// Badge helpers
// ---------------------------------------------------------------------------

const TIER_STYLES: Record<CollegeTier, string> = {
  Reach: 'bg-red-100 text-red-700',
  Target: 'bg-amber-100 text-amber-700',
  Safety: 'bg-emerald-100 text-emerald-700',
};

const STATUS_STYLES: Record<CollegeStatus, string> = {
  Considering: 'bg-slate-100 text-slate-600',
  'In Progress': 'bg-blue-100 text-blue-700',
  Submitted: 'bg-violet-100 text-violet-700',
  Accepted: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        className
      )}
    >
      {label}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface CollegeTableProps {
  colleges: CollegeApplication[];
}

export function CollegeTable({ colleges }: CollegeTableProps) {
  if (colleges.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 py-16 text-center">
        <p className="text-sm font-medium text-zinc-500">No colleges added yet.</p>
        <p className="mt-1 text-xs text-zinc-400">
          Click &ldquo;Add College&rdquo; to start tracking your applications.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* ── Desktop table (md+) ── */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-zinc-200">
        <table className="min-w-full divide-y divide-zinc-200 text-sm">
          <thead className="bg-zinc-50">
            <tr>
              {['College', 'Tier', 'Status', 'Portal', 'Added'].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {colleges.map((c) => (
              <tr key={c.id} className="hover:bg-zinc-50 transition-colors">
                <td className="px-4 py-3 font-medium text-zinc-900">{c.collegeName}</td>
                <td className="px-4 py-3">
                  <Badge label={c.tier} className={TIER_STYLES[c.tier]} />
                </td>
                <td className="px-4 py-3">
                  <Badge label={c.status} className={STATUS_STYLES[c.status]} />
                </td>
                <td className="px-4 py-3">
                  {c.portalUrl && isSafeUrl(c.portalUrl) ? (
                    <a
                      href={c.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline underline-offset-2 hover:text-blue-800 text-xs"
                    >
                      Open ↗
                    </a>
                  ) : (
                    <span className="text-zinc-400 text-xs">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-zinc-400 text-xs">
                  {new Date(c.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Mobile cards (< md) ── */}
      <div className="md:hidden space-y-3">
        {colleges.map((c) => (
          <div
            key={c.id}
            className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-semibold text-zinc-900 text-sm">{c.collegeName}</span>
              <Badge label={c.tier} className={TIER_STYLES[c.tier]} />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Badge label={c.status} className={STATUS_STYLES[c.status]} />
              {c.portalUrl && isSafeUrl(c.portalUrl) && (
                <a
                  href={c.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 text-xs underline underline-offset-2 hover:text-blue-800"
                >
                  Portal ↗
                </a>
              )}
            </div>
            <p className="mt-2 text-xs text-zinc-400">
              Added {new Date(c.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
