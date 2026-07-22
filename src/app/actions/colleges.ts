'use server';

import { revalidatePath } from 'next/cache';

import { invokeLambda } from '@/lib/lambda';
import { generateId } from '@/lib/utils';
import type { ActionResult, CreateCollegeInput } from '@/types/college';

// ---------------------------------------------------------------------------
// Server-side validation sets — mirrors the union types in src/types/college.ts.
// The <select> elements provide browser-side safety, but Server Actions are
// public POST endpoints and must validate independently.
// ---------------------------------------------------------------------------

const VALID_TIERS = new Set(['Reach', 'Target', 'Safety']);
const VALID_STATUSES = new Set([
  'Considering',
  'In Progress',
  'Submitted',
  'Accepted',
  'Rejected',
]);

function validate(data: CreateCollegeInput): string | null {
  if (!data.collegeName?.trim()) return 'College name is required.';
  if (!VALID_TIERS.has(data.tier)) return 'Invalid tier value.';
  if (!VALID_STATUSES.has(data.status)) return 'Invalid status value.';
  if (
    data.portalUrl &&
    !data.portalUrl.startsWith('https://') &&
    !data.portalUrl.startsWith('http://')
  ) {
    return 'Portal URL must start with http:// or https://.';
  }
  return null;
}

// ---------------------------------------------------------------------------
// Server Action — callable from Client Components via useTransition.
// Returns ActionResult so callers can display errors without uncaught throws.
// ---------------------------------------------------------------------------

export async function createCollege(data: CreateCollegeInput): Promise<ActionResult> {
  const validationError = validate(data);
  if (validationError) {
    return { success: false, error: validationError };
  }

  try {
    const handlerResponse = await invokeLambda({
      action: 'CREATE_COLLEGE',
      userId: data.userId,
      collegeId: generateId(), // generated server-side so the client cannot forge a specific ID
      collegeName: data.collegeName.trim(),
      tier: data.tier,
      status: data.status,
      portalUrl: data.portalUrl,
      notes: data.notes,
    });

    if (handlerResponse.statusCode !== 201) {
      // Log the raw Lambda error server-side; never send internal detail to the client.
      console.error('[createCollege] Lambda returned non-201:', handlerResponse.body);
      return { success: false, error: 'Failed to save college. Please try again.' };
    }

    // Invalidate the page cache — Next.js re-renders the route in the same roundtrip.
    revalidatePath('/');

    return { success: true };
  } catch (err) {
    // Log full error including AWS SDK detail server-side only.
    console.error('[createCollege] Lambda invocation error:', err);
    return { success: false, error: 'Failed to save college. Please try again.' };
  }
}
