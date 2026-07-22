// No 'use server' — this is a plain server-side data-fetching function,
// not a publicly callable Server Action. Import it directly in Server Components.

import { invokeLambda, toCollegeApplication } from '@/lib/lambda';
import type { CollegeApplication, RawCollegeItem } from '@/types/college';

/**
 * Fetch all college entries for a user.
 * Invokes the Lambda LIST_COLLEGES action and maps the result to CollegeApplication[].
 * Errors propagate to the nearest error.tsx boundary in the Next.js route tree.
 */
export async function getColleges(userId: string): Promise<CollegeApplication[]> {
  const handlerResponse = await invokeLambda({
    action: 'LIST_COLLEGES',
    userId,
  });

  if (handlerResponse.statusCode !== 200) {
    // Log detail server-side; do not expose Lambda internals to the client.
    console.error('[getColleges] Lambda returned non-200:', handlerResponse.body);
    throw new Error('Failed to fetch colleges.');
  }

  const rawItems = JSON.parse(handlerResponse.body) as RawCollegeItem[];
  return rawItems.map(toCollegeApplication);
}
