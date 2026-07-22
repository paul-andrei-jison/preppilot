import { GraduationCap } from 'lucide-react';

import { getColleges } from '@/lib/queries/colleges';
import { AddCollegeButton } from '@/components/AddCollegeButton';
import { CollegeTable } from '@/components/CollegeTable';

// Placeholder user ID — replace with real session user ID once auth is added.
const DEMO_USER_ID = 'demo-user-001';

export default async function Home() {
  // getColleges is a Server Action — runs on the server before the page is streamed.
  // Any error here will propagate to the nearest error.tsx boundary.
  const colleges = await getColleges(DEMO_USER_ID);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* ── Page header ── */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <GraduationCap size={22} />
          </span>
          <div>
            <h1 className="text-xl font-bold text-zinc-900">PrepPilot</h1>
            <p className="text-xs text-zinc-500">
              {colleges.length} college{colleges.length !== 1 ? 's' : ''} tracked
            </p>
          </div>
        </div>

        {/* AddCollegeButton is a Client Component — owns the modal open state */}
        <AddCollegeButton userId={DEMO_USER_ID} />
      </div>

      {/* ── College list ── */}
      <CollegeTable colleges={colleges} />
    </main>
  );
}
