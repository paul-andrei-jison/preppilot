'use client';

import { useTransition, useState } from 'react';
import { X, Loader2 } from 'lucide-react';

import { createCollege } from '@/app/actions/colleges';
import { cn } from '@/lib/utils';
import type { CollegeTier, CollegeStatus, CreateCollegeInput } from '@/types/college';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TIERS: CollegeTier[] = ['Reach', 'Target', 'Safety'];
const STATUSES: CollegeStatus[] = [
  'Considering',
  'In Progress',
  'Submitted',
  'Accepted',
  'Rejected',
];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface AddCollegeModalProps {
  isOpen: boolean;
  userId: string;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-zinc-700 mb-1">
      {children}
    </label>
  );
}

const inputClass =
  'w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 ' +
  'placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function AddCollegeModal({ isOpen, userId, onClose }: AddCollegeModalProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);

    const input: CreateCollegeInput = {
      userId,
      collegeName: data.get('collegeName') as string,
      tier: data.get('tier') as CollegeTier,
      status: data.get('status') as CollegeStatus,
      portalUrl: (data.get('portalUrl') as string) || undefined,
      notes: (data.get('notes') as string) || undefined,
    };

    startTransition(async () => {
      // createCollege is a Server Action — calling it inside startTransition
      // gives us the isPending flag without blocking the UI thread.
      const result = await createCollege(input);

      if (!result.success) {
        setError(result.error ?? 'Something went wrong. Please try again.');
        return;
      }

      // Call onClose() directly — the parent unmounts the modal, which resets
      // the form naturally. Calling form.reset() after an await risks acting on
      // an element that is no longer in the tree.
      onClose();
    });
  }

  return (
    // Fixed overlay — blocks interaction with the page behind the modal.
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative w-full max-w-md rounded-2xl bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <h2 id="modal-title" className="text-base font-semibold text-zinc-900">
            Add College
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* College Name */}
          <div>
            <Label htmlFor="collegeName">College Name *</Label>
            <input
              id="collegeName"
              name="collegeName"
              type="text"
              required
              placeholder="e.g. Massachusetts Institute of Technology"
              className={inputClass}
            />
          </div>

          {/* Tier + Status — side by side */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="tier">Tier *</Label>
              <select id="tier" name="tier" required className={inputClass}>
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="status">Status *</Label>
              <select id="status" name="status" required className={inputClass}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Portal URL */}
          <div>
            <Label htmlFor="portalUrl">Portal URL</Label>
            <input
              id="portalUrl"
              name="portalUrl"
              type="url"
              placeholder="https://apply.mit.edu"
              className={inputClass}
            />
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Notes</Label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              placeholder="Anything worth remembering…"
              className={cn(inputClass, 'resize-none')}
            />
          </div>

          {/* Inline error */}
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {isPending && <Loader2 size={14} className="animate-spin" />}
              {isPending ? 'Saving…' : 'Save College'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
