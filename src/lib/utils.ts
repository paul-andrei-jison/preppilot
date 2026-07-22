import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merges Tailwind classes safely — resolves conflicts (e.g. p-2 vs p-4) via tailwind-merge.
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// Generates a collision-resistant ID for new DynamoDB items (college SK suffix).
export function generateId(): string {
  return crypto.randomUUID();
}
