'use client';

// Thin Client Component that manages the isOpen state for AddCollegeModal.
// page.tsx is a Server Component and cannot hold useState, so this wrapper
// owns that one piece of client-only state.

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AddCollegeModal } from './AddCollegeModal';

interface AddCollegeButtonProps {
  userId: string;
}

export function AddCollegeButton({ userId }: AddCollegeButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
      >
        <Plus size={16} />
        Add College
      </button>

      <AddCollegeModal
        isOpen={isOpen}
        userId={userId}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
